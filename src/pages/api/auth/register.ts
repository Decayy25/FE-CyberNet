import bcrypt from "bcrypt";
import { AdminSchema } from "@/models/admin.models";
import { admin } from "@/utils/database";
import { ResponseHandler } from "@/utils/response";
import { TypeLoginAdmin } from "@/types/Auth";

export const register = async (body: TypeLoginAdmin) => {
  try {
    const data = await AdminSchema.validate(body, {
      abortEarly: false,
    });

    const hashed = await bcrypt.hash(data.password, 10);

    const result = await admin.insertOne({
      identifier: data.identifier,
      password: hashed,
    });

    return ResponseHandler.success(result, "sukses membuat akun");
  } catch {
    return ResponseHandler.error("gagal membuat akun");
  }
};