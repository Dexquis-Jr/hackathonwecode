import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const userId = session.user.id;

    // Récupérer le profil utilisateur
    const profiles = await sql`
      SELECT 
        up.*,
        au.name,
        au.email,
        au.image
      FROM user_profiles up
      JOIN auth_users au ON up.user_id = au.id
      WHERE up.user_id = ${userId}
      LIMIT 1
    `;

    const profile = profiles?.[0] || null;

    return Response.json({
      user: session.user,
      profile,
    });
  } catch (err) {
    console.error("GET /api/profile error", err);
    return Response.json({ error: "Erreur serveur" }, { status: 500 });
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

    const {
      role,
      phone,
      location_address,
      description,
      business_name,
      business_type,
      business_hours,
    } = body;

    // Vérifier si un profil existe déjà
    const existingProfiles = await sql`
      SELECT id FROM user_profiles WHERE user_id = ${userId} LIMIT 1
    `;

    if (existingProfiles.length > 0) {
      return Response.json(
        { error: "Un profil existe déjà pour cet utilisateur" },
        { status: 400 },
      );
    }

    // Créer le nouveau profil
    const newProfiles = await sql`
      INSERT INTO user_profiles (
        user_id,
        role,
        phone,
        location_address,
        description,
        business_name,
        business_type,
        business_hours
      ) VALUES (
        ${userId},
        ${role || "consommateur"},
        ${phone},
        ${location_address},
        ${description || null},
        ${business_name || null},
        ${business_type || null},
        ${business_hours || null}
      )
      RETURNING *
    `;

    const newProfile = newProfiles[0];

    return Response.json({
      success: true,
      profile: newProfile,
    });
  } catch (err) {
    console.error("POST /api/profile error", err);
    return Response.json(
      { error: "Erreur lors de la création du profil" },
      { status: 500 },
    );
  }
}

export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Non autorisé" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();

    const {
      phone,
      location_address,
      description,
      business_name,
      business_type,
      business_hours,
      avatar_url,
    } = body;

    const setClauses = [];
    const values = [];

    if (phone !== undefined) {
      setClauses.push(`phone = $${values.length + 1}`);
      values.push(phone);
    }
    if (location_address !== undefined) {
      setClauses.push(`location_address = $${values.length + 1}`);
      values.push(location_address);
    }
    if (description !== undefined) {
      setClauses.push(`description = $${values.length + 1}`);
      values.push(description);
    }
    if (business_name !== undefined) {
      setClauses.push(`business_name = $${values.length + 1}`);
      values.push(business_name);
    }
    if (business_type !== undefined) {
      setClauses.push(`business_type = $${values.length + 1}`);
      values.push(business_type);
    }
    if (business_hours !== undefined) {
      setClauses.push(`business_hours = $${values.length + 1}`);
      values.push(business_hours);
    }
    if (avatar_url !== undefined) {
      setClauses.push(`avatar_url = $${values.length + 1}`);
      values.push(avatar_url);
    }

    if (setClauses.length === 0) {
      return Response.json(
        { error: "Aucun champ à mettre à jour" },
        { status: 400 },
      );
    }

    const query = `
      UPDATE user_profiles 
      SET ${setClauses.join(", ")} 
      WHERE user_id = $${values.length + 1} 
      RETURNING *
    `;

    const updatedProfiles = await sql(query, [...values, userId]);
    const updatedProfile = updatedProfiles[0];

    if (!updatedProfile) {
      return Response.json({ error: "Profil non trouvé" }, { status: 404 });
    }

    return Response.json({
      success: true,
      profile: updatedProfile,
    });
  } catch (err) {
    console.error("PUT /api/profile error", err);
    return Response.json(
      { error: "Erreur lors de la mise à jour du profil" },
      { status: 500 },
    );
  }
}
