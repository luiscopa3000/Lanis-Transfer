import { Button } from "@/components/ui/button"
import { BsFillSendFill } from "react-icons/bs"

export const SendButton = () => {
    return (
        <Button className="w-full">
            <BsFillSendFill className="mr-2"/>
            Enviar Archivo
        </Button>
    )
}