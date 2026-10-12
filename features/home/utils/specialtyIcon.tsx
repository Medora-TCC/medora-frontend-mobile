import { LucideIcon } from "lucide-react-native";
import Activity from "lucide-react-native/icons/activity";
import Bone from "lucide-react-native/icons/bone";
import Brain from "lucide-react-native/icons/brain";
import Cross from "lucide-react-native/icons/cross";
import Ear from "lucide-react-native/icons/ear";
import Eye from "lucide-react-native/icons/eye";
import Heart from "lucide-react-native/icons/heart";
import HeartPulse from "lucide-react-native/icons/heart-pulse";
import Scissors from "lucide-react-native/icons/scissors";
import ShieldPlus from "lucide-react-native/icons/shield-plus";
import Stethoscope from "lucide-react-native/icons/stethoscope";
import Thermometer from "lucide-react-native/icons/thermometer";

const ICONS: [string, LucideIcon][] = [
    ["cardio", HeartPulse],
    ["psic", Brain],
    ["derma", ShieldPlus],
    ["neuro", Activity],
    ["clinic", Cross],
    ["pediat", Stethoscope],
    ["ortop", Bone],
    ["oftalm", Eye],
    ["otorrino", Ear],
    ["ginec", Heart],
    ["endocrin", Thermometer],
    ["urolog", ShieldPlus],
    ["cirurg", Scissors],
];

const normalize = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const specialtyIcon = (name: string): LucideIcon => {
    const normalized = normalize(name);
    return ICONS.find(([prefix]) => normalized.startsWith(prefix))?.[1] ?? Stethoscope;
};
