import { MembershipPlan } from "@/types/UI"
import { useCallback, useState } from "react"


export const useMembership = () => {
    const [membership, setMembership] = useState<MembershipPlan>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isEditMode, setIsEditMode] = useState<string>("");
    
    const fetchMembership = useCallback(async () => {
        try {
            setIsLoading(true)
            const res = await 
        } catch (error) {
            
        }
    })
}