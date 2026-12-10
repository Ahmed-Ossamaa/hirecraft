export interface MachineSeedCategory {
  nameEn: string;
  nameAr: string;
  machines: Array<{ nameEn: string; nameAr: string }>;
}

export interface CompanySeed {
  name: string;
  domain: string;
  industry: string;
  country: string;
  city: string;
  address: string;
  phone: string;
  description: string;
  specialties: string[];
  website: string;
  foundedYear: number;
  size: string;
  salaryCurrency: string;
  salaryBase: number;
  workContext: string;
  roles: Array<{
    title: string;
    machine: string;
    duty: string;
    requirements: string[];
  }>;
}

export interface CandidateSeed {
  firstName: string;
  lastName: string;
  title: string;
  country: string;
  city: string;
  education: string;
  educationDetails: string;
  lastCompany: string;
  bio: string;
  yearsExperience: number;
}
