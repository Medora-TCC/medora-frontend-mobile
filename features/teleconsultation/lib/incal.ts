import InCallManager from "react-native-incall-manager";

export const incall = {
  start: () => {
    try {
      InCallManager.start({ media: "video" });
      InCallManager.setForceSpeakerphoneOn(true);
    } catch {}
  },
  stop: () => {
    try {
      InCallManager.stop();
    } catch {}
  },
};