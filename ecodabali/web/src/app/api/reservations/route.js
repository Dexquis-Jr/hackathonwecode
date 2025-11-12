import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = session.user.id;
    const type = searchParams.get("type"); // "buyer" ou "seller"

    let query;
    let values;

    if (type === "seller") {
      // Réservations reçues par le vendeur
      query = `
        SELECT 
          r.*,
          p.title as product_title,
          p.image_url as product_image,
          p.reduced_price,
          buyer.name as buyer_name,
          buyer_profile.phone as buyer_phone
        FROM reservations r
        JOIN products p ON r.product_id = p.id
        JOIN auth_users buyer ON r.buyer_id = buyer.id
        LEFT JOIN user_profiles buyer_profile ON r.buyer_id = buyer_profile.user_id
        WHERE r.seller_id = $1
        ORDER BY r.created_at DESC
      `;
      values = [userId];
    } else {
      // Réservations faites par l'acheteur
      query = `
        SELECT 
          r.*,
          p.title as product_title,
          p.image_url as product_image,
          p.reduced_price,
          seller.name as seller_name,
          seller_profile.business_name,
          seller_profile.phone as seller_phone
        FROM reservations r
        JOIN products p ON r.product_id = p.id
        JOIN auth_users seller ON r.seller_id = seller.id
        LEFT JOIN user_profiles seller_profile ON r.seller_id = seller_profile.user_id
        WHERE r.buyer_id = $1
        ORDER BY r.created_at DESC
      `;
      values = [userId];
    }

    const reservations = await sql(query, values);

    return Response.json({ reservations });
  } catch (err) {
    console.error("GET /api/reservations error", err);
    return Response.json(
      { error: "Erreur lors de la récupération des réservations" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { product_id, seller_id, message } = body;

    // Vérifier que le produit existe et est disponible
    const products = await sql`
      SELECT status, seller_id FROM products WHERE id = ${product_id} LIMIT 1
    `;

    if (products.length === 0) {
      return Response.json({ error: "Produit non trouvé" }, { status: 404 });
    }

    const product = products[0];

    if (product.status !== "disponible") {
      return Response.json(
        { error: "Ce produit n'est plus disponible" },
        { status: 400 },
      );
    }

    if (product.seller_id === userId) {
      return Response.json(
        { error: "Vous ne pouvez pas réserver votre propre produit" },
        { status: 400 },
      );
    }

    // Vérifier qu'il n'y a pas déjà une réservation en cours
    const existingReservations = await sql`
      SELECT id FROM reservations 
      WHERE product_id = ${product_id} AND buyer_id = ${userId} AND status IN ('en_attente', 'confirmee')
      LIMIT 1
    `;

    if (existingReservations.length > 0) {
      return Response.json(
        { error: "Vous avez déjà une réservation en cours pour ce produit" },
        { status: 400 },
      );
    }

    // Créer la réservation
    const newReservations = await sql`
      INSERT INTO reservations (
        product_id,
        buyer_id,
        seller_id,
        message,
        status
      ) VALUES (
        ${product_id},
        ${userId},
        ${seller_id},
        ${message || null},
        'en_attente'
      )
      RETURNING *
    `;

    const newReservation = newReservations[0];

    // Mettre à jour le statut du produit
    await sql`
      UPDATE products SET status = 'reserve' WHERE id = ${product_id}
    `;

    return Response.json({
      success: true,
      reservation: newReservation,
    });
  } catch (err) {
    console.error("POST /api/reservations error", err);
    return Response.json(
      { error: "Erreur lors de la création de la réservation" },
      { status: 500 },
    );
  }
}
