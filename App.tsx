import React, { useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  StatusBar,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';

const COLORS = ['#F8FAFC', '#111827', '#EF4444', '#F97316', '#EAB308', '#22C55E', '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899'];

type Stroke = {
  path: ReturnType<typeof Skia.Path.Make>;
  color: string;
  width: number;
};

export default function App() {
  const { width: screenWidth } = useWindowDimensions();
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);
  const [color, setColor] = useState(COLORS[0]);
  const [brushSize, setBrushSize] = useState(5);
  const strokesRef = useRef<Stroke[]>([]);
  const activeRef = useRef<Stroke | null>(null);
  const colorRef = useRef(color);
  const sizeRef = useRef(brushSize);

  colorRef.current = color;
  sizeRef.current = brushSize;

  const drawingResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          const path = Skia.Path.Make();
          path.moveTo(event.nativeEvent.locationX, event.nativeEvent.locationY);
          const next: Stroke = {
            path,
            color: colorRef.current,
            width: sizeRef.current,
          };
          activeRef.current = next;
          setActiveStroke(next);
        },
        onPanResponderMove: (event) => {
          const current = activeRef.current;
          if (!current) return;
          current.path.lineTo(event.nativeEvent.locationX, event.nativeEvent.locationY);
          setActiveStroke({ ...current });
        },
        onPanResponderRelease: () => {
          const current = activeRef.current;
          if (current) {
            const next = [...strokesRef.current, current];
            strokesRef.current = next;
            setStrokes(next);
          }
          activeRef.current = null;
          setActiveStroke(null);
        },
        onPanResponderTerminate: () => {
          activeRef.current = null;
          setActiveStroke(null);
        },
      }),
    [],
  );

  const undo = () => {
    const next = strokesRef.current.slice(0, -1);
    strokesRef.current = next;
    setStrokes(next);
  };

  const clearCanvas = () => {
    strokesRef.current = [];
    activeRef.current = null;
    setStrokes([]);
    setActiveStroke(null);
  };

  const canvasWidth = Math.max(280, screenWidth - 28);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#080B12" />
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>STUDIO CRIATIVO</Text>
          <Text style={styles.title}>APP-DESENHO</Text>
        </View>
        <View style={styles.statusPill}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>OFFLINE</Text>
        </View>
      </View>

      <View style={styles.toolbar}>
        <View style={styles.toolLabelRow}>
          <Text style={styles.sectionLabel}>CORES</Text>
          <Text style={styles.muted}>{color.toUpperCase()}</Text>
        </View>
        <View style={styles.palette}>
          {COLORS.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityLabel={`Selecionar cor ${item}`}
              onPress={() => setColor(item)}
              style={[
                styles.swatch,
                { backgroundColor: item },
                color === item && styles.swatchSelected,
                item === '#111827' && styles.darkSwatch,
              ]}
            />
          ))}
        </View>
        <View style={styles.sizeRow}>
          <Text style={styles.sectionLabel}>ESPESSURA</Text>
          <View style={styles.sizeControls}>
            <Pressable style={styles.sizeButton} onPress={() => setBrushSize((v) => Math.max(1, v - 2))}>
              <Text style={styles.sizeButtonText}>−</Text>
            </Pressable>
            <View style={styles.sizePreview}>
              <View style={[styles.sizeDot, { width: brushSize + 3, height: brushSize + 3, backgroundColor: color }]} />
            </View>
            <Pressable style={styles.sizeButton} onPress={() => setBrushSize((v) => Math.min(30, v + 2))}>
              <Text style={styles.sizeButtonText}>+</Text>
            </Pressable>
            <Text style={styles.sizeValue}>{brushSize}px</Text>
          </View>
        </View>
      </View>

      <View style={styles.canvasHeading}>
        <Text style={styles.sectionLabel}>ÁREA DE DESENHO</Text>
        <Text style={styles.muted}>{strokes.length} traços</Text>
      </View>

      <View style={[styles.canvasFrame, { width: canvasWidth }]}>
        <Canvas style={StyleSheet.absoluteFill}>
          <Path path={Skia.Path.Make()} color="transparent" />
          {strokes.map((stroke, index) => (
            <Path
              key={index}
              path={stroke.path}
              color={stroke.color}
              style="stroke"
              strokeWidth={stroke.width}
              strokeCap="round"
              strokeJoin="round"
            />
          ))}
          {activeStroke && (
            <Path
              path={activeStroke.path}
              color={activeStroke.color}
              style="stroke"
              strokeWidth={activeStroke.width}
              strokeCap="round"
              strokeJoin="round"
            />
          )}
        </Canvas>
        <View style={StyleSheet.absoluteFill} {...drawingResponder.panHandlers} />
        {strokes.length === 0 && !activeStroke && (
          <View pointerEvents="none" style={styles.canvasHint}>
            <Text style={styles.hintIcon}>✦</Text>
            <Text style={styles.hintTitle}>Sua próxima ideia começa aqui</Text>
            <Text style={styles.hintText}>Desenhe com o dedo na área em branco</Text>
          </View>
        )}
      </View>

      <View style={styles.bottomBar}>
        <Pressable style={styles.actionButton} onPress={undo} disabled={strokes.length === 0}>
          <Text style={[styles.actionIcon, strokes.length === 0 && styles.disabledText]}>↶</Text>
          <Text style={[styles.actionText, strokes.length === 0 && styles.disabledText]}>DESFAZER</Text>
        </Pressable>
        <View style={styles.bottomDivider} />
        <Pressable style={styles.actionButton} onPress={clearCanvas} disabled={strokes.length === 0}>
          <Text style={[styles.actionIcon, strokes.length === 0 && styles.disabledText]}>⌫</Text>
          <Text style={[styles.actionText, strokes.length === 0 && styles.disabledText]}>LIMPAR TELA</Text>
        </Pressable>
      </View>
      <Text style={styles.footer}>FEITO PARA CRIAR · SEM INTERNET</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080B12', alignItems: 'center', paddingHorizontal: 14 },
  header: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, paddingBottom: 18 },
  eyebrow: { color: '#7C8AA5', fontSize: 9, letterSpacing: 2.4, fontWeight: '700' },
  title: { color: '#F8FAFC', fontSize: 21, fontWeight: '900', letterSpacing: 1.2, marginTop: 3 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#1D3440', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2DD4BF' },
  statusText: { color: '#7DD3C7', fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  toolbar: { width: '100%', backgroundColor: '#101622', borderColor: '#202B3C', borderWidth: 1, borderRadius: 16, padding: 13, marginBottom: 15 },
  toolLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionLabel: { color: '#9AA8BE', fontSize: 9, fontWeight: '800', letterSpacing: 1.5 },
  muted: { color: '#63728A', fontSize: 10, fontWeight: '600' },
  palette: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 5 },
  swatch: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: 'transparent' },
  swatchSelected: { borderColor: '#38BDF8', transform: [{ scale: 1.18 }] },
  darkSwatch: { borderColor: '#526078' },
  sizeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#202B3C' },
  sizeControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sizeButton: { width: 27, height: 27, borderRadius: 8, backgroundColor: '#202B3C', alignItems: 'center', justifyContent: 'center' },
  sizeButtonText: { color: '#E2E8F0', fontSize: 18, lineHeight: 21 },
  sizePreview: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
  sizeDot: { borderRadius: 20 },
  sizeValue: { color: '#D5DEEA', fontSize: 11, fontWeight: '700', minWidth: 28 },
  canvasHeading: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, paddingHorizontal: 2 },
  canvasFrame: { flex: 1, minHeight: 180, maxHeight: 620, backgroundColor: '#F8FAFC', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#344256' },
  canvasHint: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  hintIcon: { color: '#94A3B8', fontSize: 27, marginBottom: 9 },
  hintTitle: { color: '#64748B', fontSize: 14, fontWeight: '700' },
  hintText: { color: '#94A3B8', fontSize: 11, marginTop: 5 },
  bottomBar: { width: '100%', height: 54, backgroundColor: '#101622', borderWidth: 1, borderColor: '#202B3C', borderRadius: 13, marginTop: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: '100%' },
  actionIcon: { color: '#DCE7F5', fontSize: 20 },
  actionText: { color: '#C4D0E0', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  disabledText: { color: '#465267' },
  bottomDivider: { width: 1, height: 23, backgroundColor: '#29364A' },
  footer: { color: '#465267', fontSize: 8, letterSpacing: 1.8, fontWeight: '700', paddingTop: 10, paddingBottom: 5 },
});
