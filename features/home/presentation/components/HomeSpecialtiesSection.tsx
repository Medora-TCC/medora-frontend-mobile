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
        title: "Cardiologista",
        icon: (color) => <HeartPulse size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "psicologo",
        title: "Psicologo",
        icon: (color) => <Brain size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "dermatologista",
        title: "Dermatologista",
        icon: (color) => <ShieldPlus size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "neurologista",
        title: "Neurologista",
        icon: (color) => <Activity size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "geral",
        title: "Geral",
        icon: (color) => <Cross size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "pediatra",
        title: "Pediatra",
        icon: (color) => <Stethoscope size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "ortopedista",
        title: "Ortopedista",
        icon: (color) => <Bone size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "oftalmologista",
        title: "Oftalmologista",
        icon: (color) => <Eye size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "otorrino",
        title: "Otorrino",
        icon: (color) => <Ear size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "ginecologista",
        title: "Ginecologista",
        icon: (color) => <Heart size={20} color={color} />,
        onPress: () => { },
    },
    {
        key: "endocrinologista",
        title: "Endocrinologista",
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
        title: "Cirurgiao",
        icon: (color) => <Scissors size={20} color={color} />,
        onPress: () => { },
    },
];

export const HomeSpecialtiesSection = () => {
    // TODO: substituir MOCK_SPECIALTIES por dados de API.
    return <SpecialtyCardGrid items={MOCK_SPECIALTIES} />;
};
