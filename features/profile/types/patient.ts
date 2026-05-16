export type PatientAddress = {
  street: string;
  neighborhood: string;
  city: string;
  state: string;
};

export type Patient = {
  id: string;
  name: string;
  email: string;
  avatarUri?: string;
  memberSince: string;
  cpf: string;
  birthDate: string;
  phone: string;
  insurance?: string;
  address: PatientAddress;
};
