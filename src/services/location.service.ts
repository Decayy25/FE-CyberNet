import instance from "@/config/axios";
import endpoint from "./endpoint.constant";
import { LocationArea } from "@/types/UI";

const locationService = {
  predictAvailability: (payload: string) =>
    instance.post(`${endpoint.LOCATION}/predict`, payload),
  getLocation: () => instance.get(`${endpoint.LOCATION}/get`),
  getLocationById: (id: string) =>
    instance.get(`${endpoint.LOCATION}/getby/${id}`),

  addLocation: (payload: LocationArea) =>
    instance.post(`${endpoint.LOCATION}/add`, payload),
  updateLocation: (payload: Omit<LocationArea, "_id">, id: string) =>
    instance.put(`${endpoint.LOCATION}/update/${id}`, payload),

  removeLocationById: (id: string) =>
    instance.delete(`${endpoint.LOCATION}/delete/${id}`),
};

export default locationService;
