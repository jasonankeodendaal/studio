
import * as React from "react";
import YocoPaymentClientPage from "./yoco-payment-client-page";
import { getYocoKeys } from "@/services/localDataService";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function YocoPaymentSetupPage() {
    const yocoKeys = await getYocoKeys();

    return (
       <YocoPaymentClientPage initialKeys={yocoKeys} />
    );
}
