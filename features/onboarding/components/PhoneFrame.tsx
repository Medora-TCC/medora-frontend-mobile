import { Image, ImageSourcePropType, View } from "react-native";
import { HighlightArea } from "../slides";
import { SpotlightOverlay } from "./SpotlightOverlay";

type Props = {
  image: ImageSourcePropType;
  highlight: HighlightArea;
  // largura total da moldura; a altura segue a proporção de um celular (9:19.5)
  width: number;
  active: boolean;
};

export const PHONE_RATIO = 19.5 / 9;
const BEZEL = 10;

// moldura de celular desenhada em código, com o print da tela e o destaque por cima
export const PhoneFrame = ({ image, highlight, width, active }: Props) => {
  const height = width * PHONE_RATIO;
  const screenW = width - BEZEL * 2;
  const screenH = height - BEZEL * 2;

  return (
    <View
      style={{
        width,
        height,
        padding: BEZEL,
        borderRadius: width * 0.14,
        backgroundColor: "#0F172A",
        shadowColor: "#000",
        shadowOpacity: 0.25,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
        elevation: 12,
      }}
    >
      <View style={{ width: screenW, height: screenH, borderRadius: width * 0.11, overflow: "hidden", backgroundColor: "#fff" }}>
        <Image source={image} style={{ width: screenW, height: screenH }} resizeMode="cover" />
        <SpotlightOverlay area={highlight} width={screenW} height={screenH} active={active} />
      </View>
      {/* notch */}
      <View
        style={{
          position: "absolute",
          top: BEZEL + 6,
          alignSelf: "center",
          left: (width - width * 0.28) / 2,
          width: width * 0.28,
          height: 14,
          borderRadius: 7,
          backgroundColor: "#0F172A",
        }}
      />
    </View>
  );
};
