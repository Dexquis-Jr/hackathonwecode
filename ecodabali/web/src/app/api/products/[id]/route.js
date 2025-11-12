import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const products = await sql`
      SELECT 
        p.*,
        c.name as category_name,
        c.icon as category_icon,
        up.business_name,
        up.business_type,
        up.business_hours,
        up.rating as seller_rating,
        up.total_reviews,
        up.eco_badge,
        up.phone as seller_phone,
        up.location_address as seller_location,
        au.name as seller_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN user_profiles up ON p.seller_id = up.user_id
      LEFT JOIN auth_users au ON p.seller_id = au.id
      WHERE p.id = ${parseInt(id)}
      LIMIT 1
    `;

    if (products.length === 0) {
      return Response.json({ error: "Produit non trouvé" }, { status: 404 });
    }

    const product = products[0];

    return Response.json({ product });
  } catch (err) {
    console.error("GET /api/products/[id] error", err);
    return Response.json(
      { error: "Erreur lors de la récupération du produit" },
      { status: 500 },
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { id } = params;
    const userId = session.user.id;

    // Vérifier que le produit appartient à l'utilisateur
    const products = await sql`
      SELECT seller_id FROM products WHERE id = ${parseInt(id)} LIMIT 1
    `;

    if (products.length === 0) {
      return Response.json({ error: "Produit non trouvé" }, { status: 404 });
    }

    if (products[0].seller_id !== userId) {
      return Response.json(
        { error: "Vous ne pouvez modifier que vos propres produits" },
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
      status,
    } = body;

    const setClauses = [];
    const values = [];

    if (title !== undefined) {
      setClauses.push(`title = $${values.length + 1}`);
      values.push(title);
    }
    if (description !== undefined) {
      setClauses.push(`description = $${values.length + 1}`);
      values.push(description);
    }
    if (category_id !== undefined) {
      setClauses.push(`category_id = $${values.length + 1}`);
      values.push(category_id);
    }
    if (original_price !== undefined) {
      setClauses.push(`original_price = $${values.length + 1}`);
      values.push(parseFloat(original_price));
    }
    if (reduced_price !== undefined) {
      setClauses.push(`reduced_price = $${values.length + 1}`);
      values.push(parseFloat(reduced_price));
    }
    if (quantity !== undefined) {
      setClauses.push(`quantity = $${values.length + 1}`);
      values.push(parseInt(quantity));
    }
    if (expiry_date !== undefined) {
      setClauses.push(`expiry_date = $${values.length + 1}`);
      values.push(expiry_date);
    }
    if (image_url !== undefined) {
      setClauses.push(`image_url = $${values.length + 1}`);
      values.push(image_url);
    }
    if (location_address !== undefined) {
      setClauses.push(`location_address = $${values.length + 1}`);
      values.push(location_address);
    }
    if (status !== undefined) {
      setClauses.push(`status = $${values.length + 1}`);
      values.push(status);
    }

    if (setClauses.length === 0) {
      return Response.json(
        { error: "Aucun champ à mettre à jour" },
        { status: 400 },
      );
    }

    const query = `
      UPDATE products 
      SET ${setClauses.join(", ")} 
      WHERE id = $${values.length + 1} 
      RETURNING *
    `;

    const updatedProducts = await sql(query, [...values, parseInt(id)]);
    const updatedProduct = updatedProducts[0];

    return Response.json({
      success: true,
      product: updatedProduct,
    });
  } catch (err) {
    console.error("PUT /api/products/[id] error", err);
    return Response.json(
      { error: "Erreur lors de la mise à jour du produit" },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { id } = params;
    const userId = session.user.id;

    // Vérifier que le produit appartient à l'utilisateur
    const products = await sql`
      SELECT seller_id FROM products WHERE id = ${parseInt(id)} LIMIT 1
    `;

    if (products.length === 0) {
      return Response.json({ error: "Produit non trouvé" }, { status: 404 });
    }

    if (products[0].seller_id !== userId) {
      return Response.json(
        { error: "Vous ne pouvez supprimer que vos propres produits" },
        { status: 403 },
      );
    }

    // Supprimer le produit
    await sql`DELETE FROM products WHERE id = ${parseInt(id)}`;

    return Response.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/products/[id] error", err);
    return Response.json(
      { error: "Erreur lors de la suppression du produit" },
      { status: 500 },
    );
  }
}
