export type Faq = [string, string];

export type Product = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  image_url: string;
  gallery: string[];
  features: string[];
  applications: string[];
  industries: string[];
  configurations: string[];
  faqs: Faq[];
  related_slugs: string[];
  meta_title: string;
  meta_description: string;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ProductSpecification = {
  id: string;
  product_id: string;
  label: string;
  value: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: string;
  name: string;
  location: string;
  equipment_supplied: string;
  application: string;
  description: string;
  images: string[];
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type EnquiryStatus = "new" | "contacted" | "quoted" | "closed" | "spam";

export type Enquiry = {
  id: string;
  name: string;
  company_name: string;
  mobile: string;
  email: string;
  product_interest: string;
  project_location: string;
  required_capacity: string;
  requirements: string;
  status: EnquiryStatus;
  created_at: string;
  updated_at: string;
};

export type ProductWithSpecifications = Product & {
  specifications: ProductSpecification[];
};
