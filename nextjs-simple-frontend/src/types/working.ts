export interface WorkingService {
    id: string;
    serviceId?: string; // Catalog Service ID
    // Operational fields
    cost?: number;
    weight?: number;
    turn?: string;
    quantity?: number;
    brandContainer?: string;
    receptionDate?: string;
    operationDate?: string;
    storage?: string;
    containerTypeId?: string;
    chargeId?: string;
    notes?: string;
    
    // Catalog fields (flattened from backend)
    name: string;
    description?: string;

    // Relations
    containerType?: {
        id: string;
        name: string;
        description?: string;
    };
    charge?: {
        id: string;
        name: string;
        description?: string;
    };
}

export interface Working {
    id: string;
    workingNumber?: string;
    ship?: string;
    clientId?: string;
    consigneeId?: string;
    destiny?: string;
    workingServiceId?: string; // Updated from serviceId
    blBooking?: string;
    state?: string;
    purchaseTotal?: number;
    saleTotal?: number;
    profitLoss?: number;
    invoiceId?: string;
    createUserId?: string;
    client?: any;
    consignee?: any;
    service?: WorkingService; // Use the new interface
    invoice?: any;
    createUser?: any;
    workingAdditionalData?: {
        epiTranslateDate?: string;
        emptyReturn?: string;
        paidGate?: string;
        demurrage?: string;
    };
    workingPurchases?: WorkingPurchase[];
    workingSales?: WorkingSale[];
}

export interface WorkingPurchase {
    id: string;
    workingId: string;
    productId: string;
    netValue: number;
    iva: number;
    grossValue: number;
    state?: string;
    notes?: string;
    purchaseOrderDate?: string;
    clientId?: string;
    product?: any;
    client?: any;
}

export interface WorkingSale {
    id: string;
    workingId: string;
    serviceId?: string; // This links to Catalog Service
    type?: string;
    category?: string;
    netValue: number;
    iva: number;
    grossValue: number;
    state?: string;
    notes?: string;
    saleOrderDate?: string;
    clientId?: string;
    service?: { id: string; name: string; description?: string }; // Catalog Service
    client?: any;
    // Operational fields
    weight?: number;
    turn?: string;
    quantity?: number;
    brandContainer?: string;
    receptionDate?: string;
    operationDate?: string;
    storage?: string;
    storageCostDay?: number;
    totalStorageCost?: number;
    containerTypeId?: string;
    chargeId?: string;
}

export interface CreateWorkingData {
    workingNumber?: string;
    ship?: string;
    clientId?: number;
    consigneeId?: number;
    destiny?: string;
    blBooking?: string;
    state?: string;
    invoiceId?: number;
    
    // Nested WorkingService data
    workingService?: {
        serviceId?: number; // Catalog Service ID (optional for updates)
        cost?: number;
        weight?: number;
        turn?: string;
        quantity?: number;
        brandContainer?: string;
        receptionDate?: string;
        operationDate?: string;
        storage?: string;
        containerTypeId?: number;
        chargeId?: number;
        notes?: string;
    };

    additionalData?: {
        epiTranslateDate?: string;
        emptyReturn?: string;
        paidGate?: string;
        demurrage?: string;
    };
}
