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

type BrushMode = 'pen' | 'pencil' | 'marker' | 'eraser';

type Stroke = {
  path: ReturnType<typeof Skia.Path.Make>;
  commands: string;
  color: string;
  width: number;
};

export default function App() {
  const { width: screenWidth } = useWindowDimensions();
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);
  const [color, setColor] = useState(COLORS[0]);
  const [brushSize, setBrushSize] = useState(5);
  const [brushMode, setBrushMode] = useState<BrushMode>('pen');
  const [redoCount, setRedoCount] = useState(0);
  const strokesRef = useRef<Stroke[]>([]);
  const redoRef = useRef<Stroke[]>([]);
  const lastPointRef = useRef({ x: 0, y: 0 });
  const activeRef = useRef<Stroke | null>(null);
  const colorRef = useRef(color);
  const sizeRef = useRef(brushSize);
  const modeRef = useRef(brushMode);

  colorRef.current = color;
  sizeRef.current = brushSize;
  modeRef.current = brushMode;

  const drawingResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          const x = event.nativeEvent.locationX;
          const y = event.nativeEvent.locationY;
          const commands = `M ${x} ${y}`;
          const path = Skia.Path.MakeFromSVGString(commands) ?? Skia.Path.Make();
          lastPointRef.current = { x, y };
          const mode = modeRef.current;
          const next: Stroke = {
            path,
            commands,
            color: mode === 'eraser' ? '#F8FAFC' : colorRef.current,
            width: mode === 'eraser' ? Math.max(18, sizeRef.current * 3) : mode === 'marker' ? sizeRef.current * 2.2 : mode === 'pencil' ? Math.max(1, sizeRef.current * 0.55) : sizeRef.current,
          };
          activeRef.current = next;
          setActiveStroke(next);
        },
        onPanResponderMove: (event) => {
          const current = activeRef.current;
          if (!current) return;
          const x = event.nativeEvent.locationX;
          const y = event.nativeEvent.locationY;
          const previous = lastPointRef.current;
          const midX = (previous.x + x) / 2;
          const midY = (previous.y + y) / 2;
          current.commands += ` Q ${previous.x} ${previous.y} ${midX} ${midY}`;
          current.path = Skia.Path.MakeFromSVGString(current.commands) ?? Skia.Path.Make();
          lastPointRef.current = { x, y };
          setActiveStroke({ ...current });
        },
        onPanResponderRelease: () => {
          const current = activeRef.current;
          if (current) {
            current.commands += ` L ${lastPointRef.current.x} ${lastPointRef.current.y}`;
            current.path = Skia.Path.MakeFromSVGString(current.commands) ?? Skia.Path.Make();
            const next = [...strokesRef.current, current];
            strokesRef.current = next;
            redoRef.current = [];
            setRedoCount(0);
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
    if (strokesRef.current.length === 0) return;
    const removed = strokesRef.current[strokesRef.current.length - 1];
    const next = strokesRef.current.slice(0, -1);
    strokesRef.current = next;
    redoRef.current = [...redoRef.current, removed];
    setRedoCount(redoRef.current.length);
    setStrokes(next);
  };

  const redo = () => {
    if (redoRef.current.length === 0) return;
    const restored = redoRef.current[redoRef.current.length - 1];
    const nextRedo = redoRef.current.slice(0, -1);
    const nextStrokes = [...strokesRef.current, restored];
    redoRef.current = nextRedo;
    strokesRef.current = nextStrokes;
    setRedoCount(nextRedo.length);
    setStrokes(nextStrokes);
  };

  const clearCanvas = () => {
    strokesRef.current = [];
    redoRef.current = [];
    activeRef.current = null;
    setStrokes([]);
    setRedoCount(0);
    setActiveStroke(null);
  };

  const canvasWidth = Math.max(280, screenWidth - 28);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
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
        <View style={styles.modeRow}>
          {([
            ['pen', 'CANETA'],
            ['pencil', 'LÁPIS'],
            ['marker', 'MARCADOR'],
            ['eraser', 'BORRACHA'],
          ] as [BrushMode, string][]).map(([mode, label]) => (
            <Pressable key={mode} onPress={() => setBrushMode(mode)} style={[styles.modeButton, brushMode === mode && styles.modeButtonActive]}>
              <Text style={[styles.modeText, brushMode === mode && styles.modeTextActive]}>{label}</Text>
            </Pressable>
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
        <Pressable style={styles.actionButton} onPress={redo} disabled={redoCount === 0}>
          <Text style={[styles.actionIcon, redoCount === 0 && styles.disabledText]}>↷</Text>
          <Text style={[styles.actionText, redoCount === 0 && styles.disabledText]}>REFAZER</Text>
        </Pressable>
        <View style={styles.bottomDivider} />
        <Pressable style={styles.actionButton} onPress={clearCanvas} disabled={strokes.length === 0}>
          <Text style={[styles.actionIcon, strokes.length === 0 && styles.disabledText]}>⌫</Text>
          <Text style={[styles.actionText, strokes.length === 0 && styles.disabledText]}>LIMPAR</Text>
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
  modeRow: { flexDirection: 'row', gap: 5, marginTop: 12 },
  modeButton: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: '#1A2433', alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  modeButtonActive: { backgroundColor: '#123047', borderColor: '#38BDF8' },
  modeText: { color: '#718198', fontSize: 8, fontWeight: '800', letterSpacing: 0.4 },
  modeTextActive: { color: '#7DD3FC' },
  sizeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#202B3C' },
  sizeControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sizeButton: { width: 27, height: 27, borderRadius: 8, backgroundColor: '#202B3C', alignItems: 'center', justifyContent: 'center' },
  sizeButtonText: { color: '#E2E8F0', fontSize: 18, lineHeight: 21 },
  sizePreview: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
  sizeDot: { borderRadius: 20 },
  sizeValue: { color: '#D5DEEA', fontSize: 11, fontWeight: '700', minWidth: 28 },
  canvasHeading: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, paddingHorizontal: 2 },
  canvasFrame: { flex: 1, minHeight: 180, maxHeight: 620, backgroundColor: '#F8FAFC', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#344256' },
  canvasHint: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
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
