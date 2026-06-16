import { NextApiRequest, NextApiResponse } from "next";
import predictAvailability from "@/services/location.service";


const handler = async ( req: NextApiRequest, res: NextApiResponse) => {
    const result = await predictAvailability(req.body);

    return res.status(200).json(result);

}

export default handler;












