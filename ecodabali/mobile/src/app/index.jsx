import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  RefreshControl,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/utils/auth/useAuth";

function ProductCard({ product, onPress }) {
  const discountPercent = Math.round(
    ((product.original_price - product.reduced_price) /
      product.original_price) *
      100,
  );
  const timeLeft = new Date(product.expiry_date) - new Date();
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: "white",
        borderRadius: 12,
        marginHorizontal: 16,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      {/* Image du produit */}
      <View
        style={{
          height: 160,
          backgroundColor: "#f3f4f6",
          borderTopLeftRadius: 12,
          borderTopRightRadius: 12,
          position: "relative",
        }}
      >
        {product.image_url ? (
          <Image
            source={{ uri: product.image_url }}
            style={{
              width: "100%",
              height: "100%",
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
            }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <Text style={{ fontSize: 32 }}>
              {product.category_icon || "📦"}
            </Text>
          </View>
        )}

        {/* Badge de réduction */}
        <View
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            backgroundColor: "#ef4444",
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 12,
          }}
        >
          <Text style={{ color: "white", fontSize: 12, fontWeight: "bold" }}>
            -{discountPercent}%
          </Text>
        </View>

        {/* Badge EcoCommerçant */}
        {product.eco_badge && (
          <View
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              backgroundColor: "#10b981",
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text style={{ color: "white", fontSize: 10 }}>
              🌱 EcoCommerçant
            </Text>
          </View>
        )}
      </View>

      {/* Contenu */}
      <View style={{ padding: 12 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 8,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#1f2937",
              flex: 1,
              marginRight: 8,
            }}
            numberOfLines={2}
          >
            {product.title}
          </Text>
          <View style={{ alignItems: "flex-end" }}>
            <Text
              style={{ fontSize: 16, fontWeight: "bold", color: "#059669" }}
            >
              {product.reduced_price}€
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: "#6b7280",
                textDecorationLine: "line-through",
              }}
            >
              {product.original_price}€
            </Text>
          </View>
        </View>

        {/* Informations du vendeur */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <View
            style={{
              width: 24,
              height: 24,
              backgroundColor: "#dcfce7",
              borderRadius: 12,
              justifyContent: "center",
              alignItems: "center",
              marginRight: 8,
            }}
          >
            <Text style={{ fontSize: 12 }}>🏪</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: "#1f2937" }}>
              {product.business_name || product.seller_name}
            </Text>
            {product.seller_rating > 0 && (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text
                  style={{ fontSize: 10, color: "#fbbf24", marginRight: 2 }}
                >
                  ⭐
                </Text>
                <Text style={{ fontSize: 10, color: "#6b7280" }}>
                  {product.seller_rating.toFixed(1)} ({product.total_reviews}{" "}
                  avis)
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Informations de temps et quantité */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text style={{ fontSize: 12, color: "#6b7280" }}>
            Quantité: {product.quantity}
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: hoursLeft < 24 ? "#ef4444" : "#6b7280",
              fontWeight: hoursLeft < 24 ? "500" : "normal",
            }}
          >
            {hoursLeft < 1 ? "Expire bientôt" : `${hoursLeft}h restantes`}
          </Text>
        </View>

        {/* Bouton de réservation */}
        <TouchableOpacity
          style={{
            backgroundColor: "#059669",
            paddingVertical: 10,
            borderRadius: 8,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontSize: 14, fontWeight: "500" }}>
            Voir le produit
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

export default function Index() {
  const insets = useSafeAreaInsets();
  const { signIn, isAuthenticated, isReady, auth } = useAuth();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (selectedCategory !== "all")
        params.append("category", selectedCategory);

      const response = await fetch(`/api/products?${params}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products);
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Erreur", "Impossible de charger les produits");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const handleSearch = () => {
    fetchProducts();
  };

  const handleProductPress = (product) => {
    Alert.alert(
      product.title,
      `Prix: ${product.reduced_price}€ (au lieu de ${product.original_price}€)\n\nVendeur: ${product.business_name || product.seller_name}\n\n${product.description || "Aucune description"}`,
      [
        { text: "Fermer", style: "cancel" },
        {
          text: "Réserver",
          onPress: () => {
            if (!isAuthenticated) {
              signIn();
              return;
            }
            Alert.alert(
              "Réservation",
              "Fonctionnalité de réservation à implémenter",
            );
          },
        },
      ],
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f9fafb" }}>
      <StatusBar style="dark" />

      {/* En-tête */}
      <View
        style={{
          backgroundColor: "white",
          paddingTop: insets.top,
          paddingHorizontal: 16,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#e5e7eb",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={{
                width: 32,
                height: 32,
                backgroundColor: "#059669",
                borderRadius: 16,
                justifyContent: "center",
                alignItems: "center",
                marginRight: 8,
              }}
            >
              <Text style={{ color: "white", fontSize: 16 }}>🌱</Text>
            </View>
            <Text
              style={{ fontSize: 18, fontWeight: "bold", color: "#1f2937" }}
            >
              EcoDabali
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              if (isAuthenticated) {
                Alert.alert(
                  "Profil",
                  `Connecté en tant que ${auth?.user?.name || "Utilisateur"}`,
                );
              } else {
                signIn();
              }
            }}
            style={{
              backgroundColor: isAuthenticated ? "#f3f4f6" : "#059669",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 16,
            }}
          >
            <Text
              style={{
                color: isAuthenticated ? "#1f2937" : "white",
                fontSize: 12,
                fontWeight: "500",
              }}
            >
              {isAuthenticated ? auth?.user?.name || "Profil" : "Se connecter"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Barre de recherche */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: "#f3f4f6",
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            marginBottom: 12,
          }}
        >
          <TextInput
            value={searchTerm}
            onChangeText={setSearchTerm}
            placeholder="Rechercher des produits..."
            style={{ flex: 1, fontSize: 14, color: "#1f2937" }}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity onPress={handleSearch}>
            <Text style={{ color: "#059669", fontSize: 14, fontWeight: "500" }}>
              🔍
            </Text>
          </TouchableOpacity>
        </View>

        {/* Filtres par catégorie */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            onPress={() => setSelectedCategory("all")}
            style={{
              backgroundColor:
                selectedCategory === "all" ? "#059669" : "#f3f4f6",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 16,
              marginRight: 8,
            }}
          >
            <Text
              style={{
                color: selectedCategory === "all" ? "white" : "#1f2937",
                fontSize: 12,
                fontWeight: "500",
              }}
            >
              Toutes
            </Text>
          </TouchableOpacity>

          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              onPress={() => setSelectedCategory(category.name)}
              style={{
                backgroundColor:
                  selectedCategory === category.name ? "#059669" : "#f3f4f6",
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 16,
                marginRight: 8,
              }}
            >
              <Text
                style={{
                  color:
                    selectedCategory === category.name ? "white" : "#1f2937",
                  fontSize: 12,
                  fontWeight: "500",
                }}
              >
                {category.icon} {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Hero Section */}
      <View
        style={{
          backgroundColor: "#059669",
          paddingHorizontal: 16,
          paddingVertical: 24,
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            color: "white",
            fontSize: 24,
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: 8,
          }}
        >
          Réduisons le gaspillage ensemble
        </Text>
        <Text
          style={{
            color: "white",
            fontSize: 14,
            textAlign: "center",
            opacity: 0.9,
          }}
        >
          Découvrez des produits de qualité à prix réduits
        </Text>
      </View>

      {/* Liste des produits */}
      <ScrollView
        style={{ flex: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={{ padding: 32, alignItems: "center" }}>
            <Text style={{ color: "#6b7280", marginBottom: 8 }}>
              Chargement des produits...
            </Text>
          </View>
        ) : products.length === 0 ? (
          <View style={{ padding: 32, alignItems: "center" }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🔍</Text>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: 8,
                textAlign: "center",
              }}
            >
              Aucun produit trouvé
            </Text>
            <Text
              style={{
                color: "#6b7280",
                textAlign: "center",
                marginBottom: 16,
              }}
            >
              Essayez de modifier vos critères de recherche
            </Text>
            {!isAuthenticated && (
              <TouchableOpacity
                onPress={signIn}
                style={{
                  backgroundColor: "#059669",
                  paddingHorizontal: 24,
                  paddingVertical: 12,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 14, fontWeight: "500" }}
                >
                  Rejoindre EcoDabali
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <>
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onPress={() => handleProductPress(product)}
              />
            ))}

            {/* Footer */}
            <View
              style={{
                padding: 24,
                alignItems: "center",
                backgroundColor: "#1f2937",
                marginTop: 24,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    backgroundColor: "#059669",
                    borderRadius: 12,
                    justifyContent: "center",
                    alignItems: "center",
                    marginRight: 8,
                  }}
                >
                  <Text style={{ color: "white", fontSize: 12 }}>🌱</Text>
                </View>
                <Text
                  style={{ color: "white", fontSize: 16, fontWeight: "bold" }}
                >
                  EcoDabali
                </Text>
              </View>
              <Text
                style={{ color: "#9ca3af", textAlign: "center", fontSize: 12 }}
              >
                La plateforme qui connecte commerçants et consommateurs pour
                réduire le gaspillage alimentaire en Côte d'Ivoire.
              </Text>
              <Text
                style={{
                  color: "#6b7280",
                  textAlign: "center",
                  fontSize: 10,
                  marginTop: 12,
                }}
              >
                © 2024 EcoDabali. Ensemble pour moins de gaspillage.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
