import { ObjectId } from "mongodb";
import { locationForm, locationShema } from "../models/location.models";
import { region } from "../utils/database";
import { ResponseHandler } from "../utils/response";
import predictAvailability, {
  normalizeAreaName,
} from "../services/location.service";

const LocationController = {
  async getLocation() {
    try {
      const result = await region.find().toArray();

      return ResponseHandler.success(result, "berhasil mengambil lokasi");
    } catch {
      return ResponseHandler.error("kesalahan mencari lokasi");
    }
  },

  async getLocationByArea(area: string) {
    try {
      const result = await region.findOne({
        area: {
          $regex: `^${area.replace(".", "\\.")}$`,
          $options: "i",
        },
      });

      if (!result) {
        return ResponseHandler.error("lokasi tidak ditemukan");
      }

      return ResponseHandler.success(
        result,
        "berhasil mengambil lokasi berdasarkan area",
      );
    } catch {
      return ResponseHandler.error("gagal menemukan lokasi berdasarkan area");
    }
  },

  async addLocation(body: locationForm) {
    try {
      const data = await locationShema.validate({
        area: normalizeAreaName(body.area),
        status: body.status,
      });

      const result = await region.insertOne(data);

      return ResponseHandler.success(
        result.insertedId,
        "sukses menambahkan lokasi",
      );
    } catch {
      return ResponseHandler.error("gagal menambahkan lokasi");
    }
  },

  async updateLocation(id: string, body: locationForm) {
    try {
      if (!ObjectId.isValid(id)) {
        return ResponseHandler.error("format ID tidak valid");
      }

      const data = await locationShema.validate({
        area: normalizeAreaName(body.area),
        status: body.status,
      });

      const result = await region.updateOne(
        {
          _id: new ObjectId(id),
        },
        {
          $set: data,
        },
      );

      if (result.matchedCount === 0) {
        return ResponseHandler.error("lokasi tidak ditemukan");
      }

      return ResponseHandler.success(result, "sukses mengedit lokasi");
    } catch {
      return ResponseHandler.error("gagal update lokasi");
    }
  },

  async removeLocationById(id: string) {
    try {
      if (!ObjectId.isValid(id)) {
        return ResponseHandler.error("format ID tidak valid");
      }

      const result = await region.findOneAndDelete({
        _id: new ObjectId(id),
      });

      if (!result) {
        return ResponseHandler.error("lokasi tidak ditemukan");
      }

      return ResponseHandler.success(result, "sukses menghapus lokasi");
    } catch {
      return ResponseHandler.error("gagal menghapus lokasi");
    }
  }
};

export default LocationController;
