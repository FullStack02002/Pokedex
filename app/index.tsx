import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface Pokemon {
  name: string;
  image: string;
  id: number;
  types: string[];
  hp: number;
}

const TYPE_COLORS: Record<string, string> = {
  fire: "#FF6B35",
  water: "#4FC3F7",
  grass: "#81C784",
  electric: "#FFD54F",
  psychic: "#F48FB1",
  ice: "#80DEEA",
  dragon: "#CE93D8",
  dark: "#90A4AE",
  fairy: "#F8BBD9",
  normal: "#BCAAA4",
  fighting: "#EF9A9A",
  flying: "#B39DDB",
  poison: "#AB47BC",
  ground: "#FFCC80",
  rock: "#A5D6A7",
  bug: "#C5E1A5",
  ghost: "#9575CD",
  steel: "#78909C",
};

function PokemonCard({ pokemon, index }: { pokemon: Pokemon; index: number }) {
  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(30);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const primaryType = pokemon.types[0] || "normal";
  const typeColor = TYPE_COLORS[primaryType] || "#BCAAA4";

  return (
    <Animated.View
      style={[
        styles.card,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <View style={styles.idBadge}>
        <Text style={styles.idText}>#{String(pokemon.id).padStart(3, "0")}</Text>
      </View>

      <View style={[styles.imageScreen, { borderColor: typeColor }]}>
        <Image
          source={{ uri: pokemon.image }}
          style={styles.pokemonImage}
          resizeMode="contain"
        />
        <View style={[styles.screenGlare, { backgroundColor: typeColor + "15" }]} />
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.pokemonName}>{pokemon.name.toUpperCase()}</Text>

        <View style={styles.typesRow}>
          {pokemon.types.map((type) => (
            <View
              key={type}
              style={[styles.typeBadge, { backgroundColor: TYPE_COLORS[type] || "#BCAAA4" }]}
            >
              <Text style={styles.typeText}>{type.toUpperCase()}</Text>
            </View>
          ))}
        </View>

        <View style={styles.hpRow}>
          <Text style={styles.hpLabel}>HP</Text>
          <View style={styles.hpBarTrack}>
            <View
              style={[
                styles.hpBarFill,
                {
                  width: `${Math.min(pokemon.hp, 100)}%` as any,
                  backgroundColor:
                    pokemon.hp > 60 ? "#81C784" : pokemon.hp > 30 ? "#FFD54F" : "#EF5350",
                },
              ]}
            />
          </View>
          <Text style={styles.hpValue}>{pokemon.hp}</Text>
        </View>
      </View>

      <View style={[styles.cornerDot, styles.cornerTL, { backgroundColor: typeColor }]} />
      <View style={[styles.cornerDot, styles.cornerBR, { backgroundColor: typeColor }]} />
    </Animated.View>
  );
}

export default function Index() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPokemon();
  }, []);

  async function fetchPokemon() {
    try {
      const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=10");
      const data = await response.json();

      const detailedPokemons = await Promise.all(
        data.results.map(async (pokemon: any) => {
          const res = await fetch(pokemon.url);
          const details = await res.json();
          return {
            name: pokemon.name,
            image: details.sprites.front_default,
            id: details.id,
            types: details.types.map((t: any) => t.type.name),
            hp: details.stats.find((s: any) => s.stat.name === "hp")?.base_stat ?? 50,
          };
        })
      );

      setPokemons(detailedPokemons);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLens} />
        <Text style={styles.headerTitle}>POKÉDEX</Text>
        <View style={styles.headerDots}>
          {["#EF5350", "#FFD54F", "#81C784"].map((c, i) => (
            <View key={i} style={[styles.headerDot, { backgroundColor: c }]} />
          ))}
        </View>
      </View>

      {/* Screen */}
      <View style={styles.screenFrame}>
        <View style={styles.screenBezel}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#81C784" />
              <Text style={styles.loadingText}>LOADING...</Text>
            </View>
          ) : (
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {pokemons.map((pokemon, index) => (
                <PokemonCard key={pokemon.name} pokemon={pokemon} index={index} />
              ))}
            </ScrollView>
          )}
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <View style={styles.dpad}>
          {(["▲", "◄", "▼", "►"] as const).map((arrow, i) => (
            <View
              key={i}
              style={[
                styles.dpadBtn,
                i === 0 && { top: 0, left: "33%" as any },
                i === 1 && { top: "33%" as any, left: 0 },
                i === 2 && { bottom: 0, left: "33%" as any },
                i === 3 && { top: "33%" as any, right: 0 },
              ]}
            >
              <Text style={styles.dpadArrow}>{arrow}</Text>
            </View>
          ))}
        </View>
        <View style={styles.actionBtns}>
          <View style={[styles.actionBtn, { backgroundColor: "#EF5350" }]}>
            <Text style={styles.actionBtnText}>B</Text>
          </View>
          <View style={[styles.actionBtn, { backgroundColor: "#4FC3F7" }]}>
            <Text style={styles.actionBtnText}>A</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const SCREEN_BG = "#0D1117";
const CARD_BG = "#161B22";
const BORDER = "#30363D";
const TEXT_PRIMARY = "#E6EDF3";
const TEXT_DIM = "#8B949E";

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#1C2128",
    alignItems: "center",
    paddingTop: 16,
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "92%",
    backgroundColor: "#EF5350",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 10,
    shadowColor: "#EF5350",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  headerLens: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#4FC3F7",
    borderWidth: 3,
    borderColor: "#fff",
  },
  headerTitle: {
    fontFamily: "monospace",
    fontSize: 20,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: 6,
  },
  headerDots: { flexDirection: "row", gap: 6 },
  headerDot: { width: 10, height: 10, borderRadius: 5 },
  screenFrame: {
    width: "92%",
    flex: 1,
    backgroundColor: "#0A0E14",
    borderRadius: 8,
    borderWidth: 3,
    borderColor: BORDER,
    overflow: "hidden",
    marginBottom: 12,
  },
  screenBezel: { flex: 1, backgroundColor: SCREEN_BG, padding: 8 },
  scrollView: { flex: 1 },
  scrollContent: { paddingVertical: 4, gap: 10 },
  card: {
    backgroundColor: CARD_BG,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    overflow: "hidden",
    position: "relative",
  },
  idBadge: { position: "absolute", top: 6, right: 10 },
  idText: { fontFamily: "monospace", fontSize: 10, color: TEXT_DIM, letterSpacing: 1 },
  imageScreen: {
    width: 80,
    height: 80,
    borderRadius: 6,
    borderWidth: 2,
    backgroundColor: "#0A0E14",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    position: "relative",
  },
  screenGlare: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: 4 },
  pokemonImage: { width: 70, height: 70 },
  infoSection: { flex: 1, gap: 6 },
  pokemonName: {
    fontFamily: "monospace",
    fontSize: 15,
    fontWeight: "700",
    color: TEXT_PRIMARY,
    letterSpacing: 2,
    marginTop: 4,
  },
  typesRow: { flexDirection: "row", gap: 6 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  typeText: { fontFamily: "monospace", fontSize: 9, fontWeight: "700", color: "#0D1117", letterSpacing: 1 },
  hpRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  hpLabel: { fontFamily: "monospace", fontSize: 10, color: TEXT_DIM, letterSpacing: 1, width: 18 },
  hpBarTrack: { flex: 1, height: 6, backgroundColor: "#21262D", borderRadius: 3, overflow: "hidden" },
  hpBarFill: { height: "100%", borderRadius: 3 },
  hpValue: { fontFamily: "monospace", fontSize: 10, color: TEXT_DIM, width: 24, textAlign: "right" },
  cornerDot: { position: "absolute", width: 5, height: 5, borderRadius: 1 },
  cornerTL: { top: 5, left: 5 },
  cornerBR: { bottom: 5, right: 5 },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontFamily: "monospace", fontSize: 12, color: TEXT_DIM, letterSpacing: 4 },
  controls: {
    width: "92%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#161B22",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  dpad: { width: 72, height: 72, position: "relative" },
  dpadBtn: {
    position: "absolute",
    width: 22,
    height: 22,
    backgroundColor: "#21262D",
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: BORDER,
  },
  dpadArrow: { color: TEXT_DIM, fontSize: 9 },
  actionBtns: { flexDirection: "row", gap: 12, alignItems: "center" },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  actionBtnText: { fontFamily: "monospace", fontWeight: "900", color: "#fff", fontSize: 13 },
});