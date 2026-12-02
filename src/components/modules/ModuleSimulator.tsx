"use client";

import React from "react";
import {
  Module1Registration,
  Module2SupplyClassification,
  Module3RateCalculator,
  Module4CgstSgst,
  Module5GoodsOrServices,
} from "./Group1Modules";
import {
  Module6ValueOfSupply,
  Module7InputTaxCredit,
  Module8ItcApportionment,
  Module9ItcUtilisation,
} from "./Group2Modules";
import {
  Module10TaxInvoice,
  Module11DebitCreditNotes,
  Module12Vouchers,
  Module13EwayBill,
} from "./Group3Modules";
import {
  Module14Authorities,
  Module15Returns,
  Module16Assessments,
  Module17Council,
  Module18TdsTcs,
  Module19Refund,
  Module20Offences,
} from "./Group4Modules";

export default function ModuleSimulator({ moduleId }: { moduleId: number }) {
  switch (moduleId) {
    case 1:
      return <Module1Registration />;
    case 2:
      return <Module2SupplyClassification />;
    case 3:
      return <Module3RateCalculator />;
    case 4:
      return <Module4CgstSgst />;
    case 5:
      return <Module5GoodsOrServices />;
    case 6:
      return <Module6ValueOfSupply />;
    case 7:
      return <Module7InputTaxCredit />;
    case 8:
      return <Module8ItcApportionment />;
    case 9:
      return <Module9ItcUtilisation />;
    case 10:
      return <Module10TaxInvoice />;
    case 11:
      return <Module11DebitCreditNotes />;
    case 12:
      return <Module12Vouchers />;
    case 13:
      return <Module13EwayBill />;
    case 14:
      return <Module14Authorities />;
    case 15:
      return <Module15Returns />;
    case 16:
      return <Module16Assessments />;
    case 17:
      return <Module17Council />;
    case 18:
      return <Module18TdsTcs />;
    case 19:
      return <Module19Refund />;
    case 20:
      return <Module20Offences />;
    default:
      return null;
  }
}
