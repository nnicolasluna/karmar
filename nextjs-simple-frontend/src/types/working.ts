export interface Working {
    id: string;
    workingNumber?: string;
    ship?: string;
    turn?: string;
    clientId?: string;
    consigneeId?: string;
    destiny?: string;
    serviceId?: string;
    containerTypeId?: string;
    blBooking?: string;
    quantity?: number;
    chargeId?: string;
    weight?: number;
    brandContainer?: string;
    receptionDate?: string;
    operationDate?: string;
    storage?: string;
    state?: string;
    purchaseTotal?: number;
    saleTotal?: number;
    profitLoss?: number;
    invoiceId?: string;
    createUserId?: string;
    client?: any;
    consignee?: any;
    service?: any;
    containerType?: any;
    charge?: any;
    workingPurchases?: WorkingPurchase[];
    workingSales?: WorkingSale[];
}

export interface WorkingPurchase {
    id: string;
    workingId: string;
    typePurchaseId: string;
    netValue: number;
    iva: number;
    grossValue: number;
    state?: string;
    notes?: string;
    purchaseOrderDate?: string;
    clientId?: string;
    typePurchase?: any;
}

export interface WorkingSale {
    id: string;
    workingId: string;
    typeSaleId: string;
    netValue: number;
    iva: number;
    grossValue: number;
    state?: string;
    notes?: string;
    saleOrderDate?: string;
    clientId?: string;
    typeSale?: any;
}

export interface CreateWorkingData {
    workingNumber?: string;
    ship?: string;
    turn?: string;
    clientId?: number;
    consigneeId?: number;
    destiny?: string;
    serviceId?: number;
    containerTypeId?: number;
    blBooking?: string;
    quantity?: number;
    chargeId?: number;
    weight?: number;
    brandContainer?: string;
    receptionDate?: string;
    operationDate?: string;
    storage?: string;
    state?: string;
    invoiceId?: number;
    additionalData?: {
        epiTranslateDate?: string;
        emptyReturn?: string;
        paidGate?: string;
        demurrage?: string;
    };
}
