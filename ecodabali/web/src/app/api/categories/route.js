import sql from "@/app/api/utils/sql";

export async function GET() {
  try {
    const categories = await sql`
      SELECT * FROM categories ORDER BY name ASC
    `;

    return Response.json({ categories });
  } catch (err) {
    console.error("GET /api/categories error", err);
    return Response.json(
      { error: "Erreur lors de la récupération des catégories" },
      { status: 500 },
    );
  }
}
