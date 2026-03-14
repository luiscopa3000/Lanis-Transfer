"use client"

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { useState } from "react"

export function SetDeviceInfoComponent () {
    const [open,setOpen] = useState(true)
    return (
        <>
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogTitle>hola</DialogTitle>
            </DialogContent>

        </Dialog>
        </>
    )
}








