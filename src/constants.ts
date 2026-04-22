export interface Proof {
  data: string;
  name: string;
  category: string;
  description?: string;
}

export interface InvestmentFlow {
  year: string;
  category: string;
  id: string;
  source: string;
  description: string;
  value: number;
  date: string;
  proofType: string;
  proofs: Proof[];
  beforeImage?: string;
  beforeImageCaption?: string;
  afterImage?: string;
  afterImageCaption?: string;
}

export interface Valuation {
  id: string;
  author: string;
  description: string;
  value: number;
}

export interface ParcelGeometry {
  id: string;
  coordinates: [number, number][];
  use: "Zazidljivo" | "Kmetijsko" | "Gozd";
  size: string;
}

export interface ComparableSale {
  location: string;
  size: string;
  price: string;
  source: string;
}

export interface PropertyReportData {
  address: string;
  propertyTitle: string;
  ownerZK: string;
  investor: string;
  purchaseContext: string;
  realPurchasePrice: number;
  formalListingPrice: number;
  loanAmount: number;
  userSavingsUsed: number;
  monthlyLoanInstallment: number;
  parcelIds: string[];
  parcels: ParcelGeometry[];
  flows: InvestmentFlow[];
  valuations: Valuation[];
  comparableSales: ComparableSale[];
  legalHistory: string;
  legalArguments: string;
  appreciationContext: string;
  loanProofs: Proof[];
  marketAnalysisMetrics: {
    buildingPlotsCount: string;
    buildingPlotsValue: number;
    agriLandSize: string;
    agriLandValue: number;
    forestSize: string;
    forestValue: number;
    previousSaleMatej: number;
  };
  orthophoto: string;
  parcelPlan: string;
  sitePlan: string;
  idpImages: string[];
  orthophotoOverlay: string;
  beforeAfterImages: {
    before: string;
    after: string;
    label: string;
  }[];
}

export const INITIAL_DATA: PropertyReportData = {
  address: "Laška vas pri Štorah 26, 3220 Štore",
  propertyTitle: "Kmetija Laška vas 26",
  ownerZK: "Manca Kragelj",
  investor: "Dejan Bohte",
  purchaseContext: "Nakup sredi leta 2021. Prvotna cena je bila 65.000 €, a smo se dogovorili za 58.000 € pod pogojem, da kupca (Dejan in Manca) izpeljeta celoten pravni posel, pogodbe in posebej opravita legalizacijo objektov za prodajalca (Kolar) na njuni drugi lokaciji. Za objavo na oglasni deski se je cena navidezno zvišala na 68.000 €, kupca pa sta prevzela tudi plačilo davka na kapitalski dobiček za to razliko 10.000 €. Dejan je preko podjetja Geopro d.o.o. vplačal 4.000 € are neposredno na TRR Kolarjev; podjetje je to nakazilo knjižilo kot posojilo lastniku Dejanu Bohte. Ostalo je bilo financirano s skupnimi prihranki (11.000 €) in kreditom.",
  realPurchasePrice: 58000,
  formalListingPrice: 68000,
  loanAmount: 40000,
  userSavingsUsed: 11000,
  monthlyLoanInstallment: 500,
  parcelIds: [
    "1085 342/1", "1085 344/1", "1085 344/2", "1085 355/2", "1085 357/1",
    "1085 357/2", "1085 358", "1085 359/2", "1085 359/3", "1085 359/4",
    "1085 359/5", "1085 360/3", "1085 731/3", "1085 359/1", "1085 731/4"
  ],
  parcels: [
    { id: "1085 342/1", use: "Zazidljivo", size: "1288 m2", coordinates: [[46.2165, 15.3210], [46.2167, 15.3210], [46.2167, 15.3213], [46.2165, 15.3213]] },
    { id: "1085 344/1", use: "Kmetijsko", size: "273 m2", coordinates: [[46.2167, 15.3210], [46.2169, 15.3210], [46.2169, 15.3213], [46.2167, 15.3213]] },
    { id: "1085 344/2", use: "Kmetijsko", size: "115 m2", coordinates: [[46.2169, 15.3210], [46.2171, 15.3210], [46.2171, 15.3213], [46.2169, 15.3213]] },
    { id: "1085 355/2", use: "Kmetijsko", size: "4050 m2", coordinates: [[46.2165, 15.3213], [46.2171, 15.3213], [46.2171, 15.3218], [46.2165, 15.3218]] },
    { id: "1085 357/1", use: "Kmetijsko", size: "1722 m2", coordinates: [[46.2165, 15.3218], [46.2171, 15.3218], [46.2171, 15.3225], [46.2165, 15.3225]] },
    { id: "1085 357/2", use: "Kmetijsko", size: "1964 m2", coordinates: [[46.2160, 15.3218], [46.2165, 15.3218], [46.2165, 15.3225], [46.2160, 15.3225]] },
    { id: "1085 358", use: "Kmetijsko", size: "686 m2", coordinates: [[46.2155, 15.3218], [46.2160, 15.3218], [46.2160, 15.3230], [46.2155, 15.3230]] },
    { id: "1085 359/2", use: "Zazidljivo", size: "411 m2", coordinates: [[46.2171, 15.3210], [46.2173, 15.3210], [46.2173, 15.3215], [46.2171, 15.3215]] },
    { id: "1085 359/3", use: "Zazidljivo", size: "2106 m2", coordinates: [[46.2171, 15.3215], [46.2173, 15.3215], [46.2173, 15.3220], [46.2171, 15.3220]] },
    { id: "1085 359/4", use: "Zazidljivo", size: "2618 m2", coordinates: [[46.2171, 15.3220], [46.2173, 15.3220], [46.2173, 15.3225], [46.2171, 15.3225]] },
    { id: "1085 359/5", use: "Zazidljivo", size: "524 m2", coordinates: [[46.2171, 15.3225], [46.2173, 15.3225], [46.2173, 15.3230], [46.2171, 15.3230]] },
    { id: "1085 360/3", use: "Kmetijsko", size: "734 m2", coordinates: [[46.2155, 15.3230], [46.2165, 15.3230], [46.2165, 15.3245], [46.2155, 15.3245]] },
    { id: "1085 731/3", use: "Gozd", size: "11746 m2", coordinates: [[46.2165, 15.3230], [46.2173, 15.3230], [46.2173, 15.3240], [46.2165, 15.3240]] },
    { id: "1085 359/1", use: "Kmetijsko", size: "2740 m2", coordinates: [[46.2160, 15.3210], [46.2165, 15.3210], [46.2165, 15.3215], [46.2160, 15.3215]] },
    { id: "1085 731/4", use: "Gozd", size: "2573 m2", coordinates: [[46.2160, 15.3215], [46.2165, 15.3215], [46.2165, 15.3218], [46.2160, 15.3218]] },
  ],
  flows: [
    {
      year: "2021",
      category: "Nakup nepremičnine",
      id: "1",
      source: "Ara (4.000 €)",
      description: "Sredstva Dejana nakazana prodajalcem ob podpisu are.",
      value: 4000,
      date: "Oktober 2021",
      proofType: "Bančni izpisek",
      proofs: []
    },
    {
      year: "2021",
      category: "Legalizacija",
      id: "legal-kolar",
      source: "Legalizacija LV2",
      description: "Popolna legalizacija hiše Zdenke in Ivana Kolar na drugi lokaciji (vključno z odmero ceste in ureditvijo meje) kot del kupnine za LV26.",
      value: 3500,
      date: "2021",
      proofType: "Račun/Pogodba",
      proofs: []
    },
    {
      year: "2021",
      category: "Davek",
      id: "tax-gain",
      source: "Davek (Umetni dvig)",
      description: "Dodatni davek na dobiček zaradi fiktivnega dviga prodajne cene na 68.000 €.",
      value: 1500,
      date: "2021",
      proofType: "Pravne vloge",
      proofs: []
    },
    {
      year: "2015",
      category: "Infrastruktura",
      id: "infra-1",
      source: "Nasip in stabilizacija",
      description: "Nasipjanje terena na mestu kozolca, stabilizacija brežin in urejanje vodotokov.",
      value: 15000,
      date: "2015-2017",
      proofType: "Gotovina",
      proofs: [],
      beforeImage: "https://images.unsplash.com/photo-1500382017468-9049fed747ef",
      afterImage: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b"
    }
  ],
  valuations: [
    {
      id: "val-1",
      author: "Vrednost brez vlaganj (Oktober 2025)",
      description: "Špekulativna prodaja Mance pod tržno ceno (brez privolitve vlagatelja).",
      value: 45000
    },
    {
      id: "val-2",
      author: "Realna tržna vrednost (Cenitev)",
      description: "Vrednost celotnega kompleksa s potencialom 3-4 zazidljivih parcel (cca 150.000 € brez gozda).",
      value: 150000
    }
  ],
  comparableSales: [
    { location: "Zazidljivo (Matej Štingl)", size: "Del kmetije", price: "30.000 €", source: "Dejanska prodaja deleža" },
    { location: "Okolica Vojnika", size: "850 m2", price: "72.000 €", source: "Remax Oglasi" }
  ],
  legalHistory: "Lastnica Manca Kragelj je nepremičnino kupila uradno za 68.000 € (formalna cena za oglasno desko), dejanska dogovorjena cena s prodajalcema Zdenko in Ivanom Kolar pa je bila 58.000 €. Celoten postopek nakupa je vodil Dejan Bohte (Geopro d.o.o.), kar potrjuje 'Pooblastilo za prodajo', ki sta mu ga podelila prodajalca. Dejan je neposredno vplačal 4.000 € are (preko TRR Geopro d.o.o.) in redno odplačeval kredit (500 €/mesečno) preko nadomestil v podjetju, vse do junija 2024. Takrat je prenehal prejemati plačo pri Geopro d.o.o., saj podjetje ni več moglo ustvarjati prihodkov zaradi odhoda pooblaščenega inženirja in neizpolnjevanja pogojev za delovanje. Oktobra 2025 je Manca brez njegove privolitve prodala del posesti Mateju Štinglu za 30.000 €.",
  legalArguments: "1. PRISPEVEK K NAKUPU: Vlagatelj je vplačal 4.000 € are, prispeval k skupnim prihrankom 11.000 € in odplačeval levji delež kredita do junija 2024. 2. STROKOVNI INPUT: Dokumenti (Pooblastila, žigi) dokazujejo, da je bil Dejan idejni vodja in strokovni manager celotne operacije, vključno z dogovorom o znižanju cene iz 65.000 € na 58.000 € v zameno za izvedbo legalizacije za prodajalca. 3. POVEČANJE VREDNOSTI: Z urejanjem statusa parcel je nepremičnino pripravil za razvoj, kar je drastično povečalo tržno vrednost nad nakupno. Zahteva se priznanje 50% solastništva.",
  appreciationContext: "Nepremičnina vključuje LV26, velik gospodarski objekt in vikend. Možnost izgradnje 3 do 4 stanovanjskih hiš na zazidljivem delu po občinskem načrtu.",
  loanProofs: [],
  marketAnalysisMetrics: {
    buildingPlotsCount: "3-4",
    buildingPlotsValue: 135000,
    agriLandSize: "3.5 ha",
    agriLandValue: 25000,
    forestSize: "1.2 ha",
    forestValue: 18000,
    previousSaleMatej: 30000
  },
  orthophoto: "https://images.unsplash.com/photo-1500382017468-9049fed747ef",
  parcelPlan: "https://images.unsplash.com/photo-1581094794329-c8112a89af12",
  sitePlan: "https://images.unsplash.com/photo-1503387762-592dea58ef23",
  orthophotoOverlay: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b",
  idpImages: [
    "https://images.unsplash.com/photo-1518005020251-582c7eb8435d",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab"
  ],
  beforeAfterImages: [
    {
      before: "https://images.unsplash.com/photo-1500382017468-9049fed747ef",
      after: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b",
      label: "Urejanje terena in stabilizacija"
    }
  ]
};
