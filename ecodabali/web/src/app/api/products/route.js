import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const maxPrice = searchParams.get("maxPrice");
    const sellerId = searchParams.get("sellerId");
    const status = searchParams.get("status") || "disponible";
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = parseInt(searchParams.get("offset")) || 0;

    let query = `
      SELECT 
        p.*,
        c.name as category_name,
        c.icon as category_icon,
        up.business_name,
        up.rating as seller_rating,
        up.eco_badge,
        au.name as seller_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN user_profiles up ON p.seller_id = up.user_id
      LEFT JOIN auth_users au ON p.seller_id = au.id
      WHERE p.status = $1 AND p.expiry_date > NOW()
    `;

    const values = [status];
    let paramCount = 1;

    if (search) {
      paramCount++;
      query += ` AND (
        LOWER(p.title) LIKE LOWER($${paramCount}) OR 
        LOWER(p.description) LIKE LOWER($${paramCount}) OR
        LOWER(up.business_name) LIKE LOWER($${paramCount})
      )`;
      values.push(`%${search}%`);
    }

    if (category && category !== "all") {
      paramCount++;
      query += ` AND c.name = $${paramCount}`;
      values.push(category);
    }

    if (maxPrice) {
      paramCount++;
      query += ` AND p.reduced_price <= $${paramCount}`;
      values.push(parseFloat(maxPrice));
    }

    if (sellerId) {
      paramCount++;
      query += ` AND p.seller_id = $${paramCount}`;
      values.push(parseInt(sellerId));
    }

    query += ` ORDER BY p.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    values.push(limit, offset);

    const products = await sql(query, values);

    return Response.json({
      products,
      total: products.length,
      hasMore: products.length === limit,
    });
  } catch (err) {
    console.error("GET /api/products error", err);
    return Response.json(
      { error: "Erreur lors de la récupération des produits" },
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

    // Vérifier que l'utilisateur est un commerçant
    const profiles = await sql`
      SELECT role FROM user_profiles WHERE user_id = ${userId} AND role = 'commercant' LIMIT 1
    `;

    if (profiles.length === 0) {
      return Response.json(
        { error: "Seuls les commerçants peuvent publier des produits" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const {
      title,
      description,
      category_id,
      original_price,
      reduced_price,
      quantity,
      expiry_date,
      image_url,
      location_address,
    } = body;

    // Validation des données
    if (
      !title ||
      !original_price ||
      !reduced_price ||
      !quantity ||
      !expiry_date
    ) {
      return Response.json(
        { error: "Champs obligatoires manquants" },
        { status: 400 },
      );
    }

    if (parseFloat(reduced_price) >= parseFloat(original_price)) {
      return Response.json(
        { error: "Le prix réduit doit être inférieur au prix original" },
        { status: 400 },
      );
    }

    if (new Date(expiry_date) <= new Date()) {
      return Response.json(
        { error: "La date d'expiration doit être dans le futur" },
        { status: 400 },
      );
    }

    // Créer le produit
    const newProducts = await sql`
      INSERT INTO products (
        seller_id,
        category_id,
        title,
        description,
        original_price,
        reduced_price,
        quantity,
        expiry_date,
        image_url,
        location_address,
        status
      ) VALUES (
        ${userId},
        ${category_id || null},
        ${title},
        ${description || null},
        ${parseFloat(original_price)},
        ${parseFloat(reduced_price)},
        ${parseInt(quantity)},
        ${expiry_date},
        ${image_url || null},
        ${location_address || null},
        'disponible'
      )
      RETURNING *
    `;

    const newProduct = newProducts[0];

    return Response.json({
      success: true,
      product: newProduct,
    });
  } catch (err) {
    console.error("POST /api/products error", err);
    return Response.json(
      { error: "Erreur lors de la création du produit" },
      { status: 500 },
    );
  }
}
