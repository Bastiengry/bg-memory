import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

type Card = {
  id: string;
  emoji: string;
  faceUp: boolean;
  matched: boolean;
};

const CARD_EMOJIS = [
  '🚗',
  '🚀',
  '🦊',
  '🌈',
  '⚽',
  '🍕',
  '🐼',
  '🎸',
  '🐙',
  '🦄',
  '🍩',
  '🪐',
];

const LEVELS = [
  { name: 'Facile', pairs: 6, columns: 3 },
  { name: 'Moyen', pairs: 8, columns: 4 },
  { name: 'Difficile', pairs: 10, columns: 4 },
];

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

function createDeck(pairs: number): Card[] {
  const cards = CARD_EMOJIS.slice(0, pairs).flatMap((emoji, index) => [
    { id: `${index}-a`, emoji, faceUp: false, matched: false },
    { id: `${index}-b`, emoji, faceUp: false, matched: false },
  ]);
  return shuffle(cards);
}

export default function App() {
  const { width } = useWindowDimensions();
  const [levelIndex, setLevelIndex] = useState(0);
  const [deck, setDeck] = useState<Card[]>(() => createDeck(LEVELS[0].pairs));
  const [flippedIndexes, setFlippedIndexes] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const level = LEVELS[levelIndex];
  const matchedPairs = deck.filter(card => card.matched).length / 2;
  const isWon = deck.length > 0 && deck.every(card => card.matched);
  const gridWidth = Math.min(width - 32, 420);
  const gap = 8;
  const cardWidth = Math.floor(
    (gridWidth - gap * (level.columns - 1)) / level.columns,
  );
  const cardHeight = Math.min(Math.round(cardWidth * 1.1), 104);
  const score = Math.max(0, level.pairs * 100 - moves * 10);

  useEffect(() => {
    if (flippedIndexes.length !== 2) {
      return;
    }

    const [firstIndex, secondIndex] = flippedIndexes;
    const isMatch = deck[firstIndex].emoji === deck[secondIndex].emoji;

    const timeout = setTimeout(
      () => {
        setDeck(currentDeck =>
          currentDeck.map((card, index) => {
            if (index !== firstIndex && index !== secondIndex) {
              return card;
            }
            if (isMatch) {
              return { ...card, matched: true };
            }
            return { ...card, faceUp: false };
          }),
        );
        setFlippedIndexes([]);
      },
      isMatch ? 450 : 1000,
    );

    return () => clearTimeout(timeout);
  }, [deck, flippedIndexes]);

  function startLevel(index: number) {
    setLevelIndex(index);
    setDeck(createDeck(LEVELS[index].pairs));
    setFlippedIndexes([]);
    setMoves(0);
  }

  function flipCard(index: number) {
    const card = deck[index];
    if (
      flippedIndexes.length === 2 ||
      flippedIndexes.includes(index) ||
      card.faceUp ||
      card.matched ||
      isWon
    ) {
      return;
    }

    const nextFlippedIndexes = [...flippedIndexes, index];
    setFlippedIndexes(nextFlippedIndexes);
    setDeck(currentDeck =>
      currentDeck.map((item, itemIndex) =>
        itemIndex === index ? { ...item, faceUp: true } : item,
      ),
    );

    if (nextFlippedIndexes.length === 2) {
      setMoves(currentMoves => currentMoves + 1);
    }
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Memory Voyage</Text>
          <Text style={styles.subtitle}>Trouve toutes les paires !</Text>

          <View style={styles.levelSelector}>
            {LEVELS.map((item, index) => (
              <Pressable
                key={item.name}
                accessibilityRole="button"
                accessibilityState={{ selected: index === levelIndex }}
                onPress={() => startLevel(index)}
                style={[
                  styles.levelButton,
                  index === levelIndex && styles.levelButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.levelButtonText,
                    index === levelIndex && styles.levelButtonTextActive,
                  ]}
                >
                  {item.name}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.stats}>
            <Text style={styles.stat}>
              Paires : {matchedPairs}/{level.pairs}
            </Text>
            <Text style={styles.stat}>Coups : {moves}</Text>
          </View>

          {isWon ? (
            <View style={styles.winCard}>
              <Text style={styles.winEmoji}>🎉</Text>
              <Text style={styles.winTitle}>Bien joué !</Text>
              <Text style={styles.winText}>
                Tu as terminé le niveau {level.name} en {moves} coups.
              </Text>
              <Text style={styles.score}>Score : {score}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => startLevel(levelIndex)}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Rejouer</Text>
              </Pressable>
              {levelIndex < LEVELS.length - 1 && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => startLevel(levelIndex + 1)}
                  style={styles.secondaryButton}
                >
                  <Text style={styles.secondaryButtonText}>Niveau suivant</Text>
                </Pressable>
              )}
            </View>
          ) : (
            <View style={[styles.grid, { width: gridWidth }]}>
              {deck.map((card, index) => {
                const visible = card.faceUp || card.matched;
                return (
                  <Pressable
                    key={card.id}
                    accessibilityRole="button"
                    accessibilityLabel={
                      visible ? `Carte ${card.emoji}` : 'Carte cachée'
                    }
                    disabled={flippedIndexes.length === 2 || visible || isWon}
                    onPress={() => flipCard(index)}
                    style={[
                      styles.card,
                      { width: cardWidth, height: cardHeight },
                      card.faceUp && styles.cardFaceUp,
                      card.matched && styles.cardMatched,
                    ]}
                  >
                    <Text
                      style={[
                        styles.cardText,
                        {
                          fontSize: Math.max(28, Math.round(cardWidth * 0.45)),
                        },
                        !visible && styles.cardHiddenText,
                      ]}
                    >
                      {visible ? card.emoji : '?'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <Text style={styles.footer}>Hors connexion • Parfait en voiture</Text>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#151832',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    color: '#C7CBF5',
    fontSize: 16,
    marginTop: 4,
    textAlign: 'center',
  },
  levelSelector: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  levelButton: {
    backgroundColor: '#2A2F55',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  levelButtonActive: {
    backgroundColor: '#7C5CFF',
  },
  levelButtonText: {
    color: '#C7CBF5',
    fontWeight: '600',
  },
  levelButtonTextActive: {
    color: '#FFFFFF',
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
    marginVertical: 16,
  },
  stat: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#7C5CFF',
    borderRadius: 14,
    elevation: 3,
    justifyContent: 'center',
  },
  cardFaceUp: {
    backgroundColor: '#FFFFFF',
  },
  cardMatched: {
    backgroundColor: '#B8F2D0',
  },
  cardText: {
    color: '#252A4A',
    fontWeight: 'bold',
  },
  cardHiddenText: {
    color: '#FFFFFF',
  },
  winCard: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    marginTop: 16,
    maxWidth: 360,
    padding: 24,
    width: '100%',
  },
  winEmoji: {
    fontSize: 56,
  },
  winTitle: {
    color: '#252A4A',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 8,
  },
  winText: {
    color: '#4A506F',
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  score: {
    color: '#7C5CFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 16,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#7C5CFF',
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    width: '100%',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    width: '100%',
  },
  secondaryButtonText: {
    color: '#7C5CFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    color: '#9298C7',
    fontSize: 12,
    marginTop: 16,
    paddingBottom: 8,
    textAlign: 'center',
  },
});
