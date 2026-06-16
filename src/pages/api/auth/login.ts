import { TypeLoginAdmin } from "@/types/UI";
import { AdminSchema } from "@/models/admin.models";
import { admin } from "@/utils/database";
import { ResponseHandler } from "@/utils/response";
import { JWT_SECRET } from "@/utils/envronment";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"

const Login = async (body: TypeLoginAdmin) => {
  try {
    const data = await AdminSchema.validate(body, {
      abortEarly: false,
    });

    const Admin = await admin.findOne({ identifier: data.identifier });

    if(!Admin) {
        return ResponseHandler.validation(["Identifier atau password salah"]);
    }

   const match = await bcrypt.compare(data.password, Admin.password);

   if(!match) {
    return ResponseHandler.validation(["Identifier atau password salah"]);
   }

   const token = jwt.sign(
    {
        id: Admin._id,
        name: Admin.identifier,
    },
    JWT_SECRET,
    {
        expiresIn: "1d"
    }
   );

   return ResponseHandler.success({
    id: Admin._id.toString(),
    token,
    identifier: Admin.identifier
   })
  } catch {
    return ResponseHandler.error("Terjadi kesalahan saat login")
  }
};

export default Login;