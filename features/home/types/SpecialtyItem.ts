export type SpecialtyItem = {
    key: string;
    title: string;
    icon: React.ReactNode | ((color: string) => React.ReactNode);
    onPress?: () => void;
};
