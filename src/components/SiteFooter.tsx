import RidgelineDitherFooter from "@/components/ui/ridgeline-dither-footer";

export function SiteFooter() {
  return (
    <div className="w-full">
      <RidgelineDitherFooter
        preset="night"
        artOnly
        height="320px"
        sceneMinHeight="320px"
        seed={7}
        ridges={6}
        pixel={2}
        mist={0.78}
        maxWidth="100%"
        fontFamily="var(--font-sans)"
        monoFamily="var(--font-mono)"
        palette={{
          paper: "#090a09",
          ink: "#f4f4f5",
          muted: "#8b9490",
          line: "#1e2522",
          heart: "#3ecf8e",
          tones: [
            "#090a09",
            "#0d1a14",
            "#132e22",
            "#1b4935",
            "#266e4f",
            "#329e70",
            "#3ecf8e",
          ],
        }}
      />
    </div>
  );
}
