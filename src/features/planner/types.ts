export type TravelTheme = "food" | "nature" | "culture" | "rest";

export type PlannerForm = {
  additionalRequest: string;
  arrivalTime: string;
  budget: string;
  departureDate: string;
  departureTime: string;
  diningPreference: string;
  dislikedActivities: string[];
  essentialActivities: string[];
  groupType: string;
  lodgingType: string;
  mandatoryActivities: string[];
  memberAges: string;
  memberCount: string;
  preferredActivities: string[];
  restaurantReservation: string;
  travelDate: string;
  travelPace: string;
};

export type Product = {
  category: string;
  id: string;
  imageUrl: string;
  location: string;
  price: number;
  title: string;
};

export type ItineraryItem = Product & {
  endTime: string;
  payableOnSite: number;
  reservationAmount: number;
  startTime: string;
  travelMinutes: number;
};

export type ItineraryDay = { date: string; items: ItineraryItem[]; title: string };

export type ValidationItem = { detail: string; label: string; status: "pass" | "warning" | "fail" };

export type ItineraryResult = {
  days: ItineraryDay[];
  remainingBudget: number;
  reservationAmount: number;
  sitePaymentAmount: number;
  totalBudget: number;
  validation: ValidationItem[];
};