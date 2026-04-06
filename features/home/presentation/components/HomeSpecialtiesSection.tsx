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
import { SpecialtyCardGrid, SpecialtyItem } from "./SpecialtyCardGrid";

const MOCK_SPECIALTIES: SpecialtyItem[] = [
    {
        key: "cardiologista",
        title: "Cardiologia",
        icon: (color) => <HeartPulse size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "psicologo",
        title: "Psicologia",
        icon: (color) => <Brain size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "dermatologista",
        title: "Dermatologia",
        icon: (color) => <ShieldPlus size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "neurologista",
        title: "Neurologia",
        icon: (color) => <Activity size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "geral",
        title: "Clinica Geral",
        icon: (color) => <Cross size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "pediatra",
        title: "Pediatria",
        icon: (color) => <Stethoscope size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "ortopedista",
        title: "Ortopedia",
        icon: (color) => <Bone size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "oftalmologista",
        title: "Oftalmologia",
        icon: (color) => <Eye size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "otorrino",
        title: "Otorrinolaringologia",
        icon: (color) => <Ear size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "ginecologista",
        title: "Ginecologia",
        icon: (color) => <Heart size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "endocrinologista",
        title: "Endocrinologia",
        icon: (color) => <Thermometer size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "urologista",
        title: "Urologista",
        icon: (color) => <ShieldPlus size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "cirurgiao",
        title: "Cirurgia Geral",
        icon: (color) => <Scissors size={20} color={color} />,
        onPress: () => { },
    },
];

export const HomeSpecialtiesSection = () => {
    // TODO: substituir MOCK_SPECIALTIES por dados de API.
    return <SpecialtyCardGrid items={MOCK_SPECIALTIES} />;
};
