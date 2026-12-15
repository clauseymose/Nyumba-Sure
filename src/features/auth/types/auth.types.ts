export interface LoginCredentials {
  email:    string;
  password: string;
}

export interface RegisterData {
  email:             string;
  password:          string;
  confirmPassword:   string;
  fullLegalName:     string;
  phoneNumber:       string;
  nationalId:        string;
  businessName?:     string;
  propertyOwnership: string;
}