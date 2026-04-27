import { router } from "expo-router";
import {
    Activity,
    Bone,
    Brain,
    Cross,
    Ear,
    Eye,
    Heart,
    HeartPulse,
    Scissors,
    ShieldPlus,
    Stethoscope,
    Thermometer,
} from "lucide-react-native";
import { SpecialtyItem } from "../types/SpecialtyItem";

const goToMaintenance = () => {
    router.replace("/maintenance");
};

const goToNotFound = () => {
    router.replace("/(status)/error-404" as never);
};

const goToServerError = () => {
    router.replace("/(status)/error-500" as never);
};

const goToOfflineError = () => {
    router.replace("/(status)/error-offline" as never);
};

export const HOME_SPECIALTIES_MOCK: SpecialtyItem[] = [
    // Exemplo: os 3 primeiros cards apontam para telas de status/erro.
    {
        key: "cardiologista",
        title: "Cardiologia",
        icon: (color) => <HeartPulse size={20} color={color} />,
        onPress: goToOfflineError,
    },
    {
        key: "psicologo",
        title: "Psicologia",
        icon: (color) => <Brain size={20} color={color} />,
        onPress: goToNotFound,
    },
    {
        key: "dermatologista",
        title: "Dermatologia",
        icon: (color) => <ShieldPlus size={20} color={color} />,
        onPress: goToServerError,
    },
    {
        key: "neurologista",
        title: "Neurologia",
        icon: (color) => <Activity size={20} color={color} />,
        onPress: goToMaintenance,
    },
    {
        key: "geral",
        title: "Clinica Geral",
        icon: (color) => <Cross size={20} color={color} />,
        onPress: goToMaintenance,
    },
    {
        key: "pediatra",
        title: "Pediatria",
        icon: (color) => <Stethoscope size={20} color={color} />,
        onPress: goToMaintenance,
    },
    {
        key: "ortopedista",
        title: "Ortopedia",
        icon: (color) => <Bone size={20} color={color} />,
        onPress: goToMaintenance,
    },
    {
        key: "oftalmologista",
        title: "Oftalmologia",
        icon: (color) => <Eye size={20} color={color} />,
        onPress: goToMaintenance,
    },
    {
        key: "otorrino",
        title: "Otorrinolaringologia",
        icon: (color) => <Ear size={20} color={color} />,
        onPress: goToMaintenance,
    },
    {
        key: "ginecologista",
        title: "Ginecologia",
        icon: (color) => <Heart size={20} color={color} />,
        onPress: goToMaintenance,
    },
    {
        key: "endocrinologista",
        title: "Endocrinologia",
        icon: (color) => <Thermometer size={20} color={color} />,
        onPress: goToMaintenance,
    },
    {
        key: "urologista",
        title: "Urologia",
        icon: (color) => <ShieldPlus size={20} color={color} />,
        onPress: goToMaintenance,
    },
    {
        key: "cirurgiao",
        title: "Cirurgia Geral",
        icon: (color) => <Scissors size={20} color={color} />,
        onPress: goToMaintenance,
    },
];
