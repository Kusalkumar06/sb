import type { Response,Request,NextFunction } from "express";
import "dotenv/config"
import jwt from "jsonwebtoken"
import { SECRET_CODE } from "./config.js";


export const authenticate = async(req: Request,res: Response, next: NextFunction ) => {
  const headers = req.headers["authorization"]
  const token = headers?.split(" ")[1]

  if (!token) {
    return res.json(401).json({
      message: `Token not provided`
    })
  }
    if (!SECRET_CODE)  {
      return res.status(500).json({ message: "Server misconfiguration" })
    }
    const verified = jwt.verify(token,SECRET_CODE as string)
    if (!verified) {

    }
    if(verified){
      //@ts-ignore
      req.userId = verified.id;
      next()
    } else {
      res.status(403).json({
        message: "You are not logged in."
      })
    }
}