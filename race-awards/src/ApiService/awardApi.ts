// eplace the old port 5001 reference with 7179 to match your environment
const BASE_URL = 'https://localhost:7179/api'; 
export const submitNomination = async (payload: any) => {
    try {
      const response = await fetch('https://localhost:7179/api/Data/SubmitNomination', {
        method: 'POST',
        headers: {
          'accept': '*/*',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`
        },
        body: JSON.stringify(payload)
      });
  
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Nomination submission rejected by backend service.');
      }
  
      return await response.json(); 
    } catch (error: any) {
      console.error('API execution network failure:', error);
      return { success: false, message: error.message || 'Network connectivity error. Please try again.' };
    }
  };


  export interface DmsFileUploadPayload {
    userId: string;
    fileInfoDT: string; // The base64 string without data prefix
    documentName: string;
    documentType: string;
    entryBy: string;
    application: string;
  }
  
  export const uploadFileToDMS = async (file: File, userId: string, applicationName: string = "RACE Award") => {
    return new Promise<{ success: boolean; data?: any; message?: string }>((resolve, reject) => {
      const reader = new FileReader();
  
      // Convert the File object to Base64
      reader.readAsDataURL(file);
  
      reader.onload = async () => {
        try {
          const rawBase64 = reader.result as string;
          // Strip out the Data URL header prefix (e.g., "data:image/jpeg;base64,")
          const base64Content = rawBase64.split(',')[1];
  
          // Infer document format/type extension
          const extension = file.name.split('.').pop() || 'png';
  
          const payload: DmsFileUploadPayload = {
            userId: userId || "TESTSUP",
            fileInfoDT: base64Content,
            documentName: file.name,
            documentType: extension,
            entryBy: userId || "TESTSUP",
            application: applicationName
          };
  
          const response = await fetch('https://localhost:7179/api/DMS/FILE_UPLOAD_DMS', {
            method: 'POST',
            headers: {
              'accept': '*/*',
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`
            },
            body: JSON.stringify(payload)
          });
  
          if (!response.ok) {
            throw new Error(`DMS Upload Failed with status ${response.status}`);
          }
  
          const data = await response.json();
          resolve({ success: true, data });
        } catch (error: any) {
          console.error("DMS File Upload Error:", error);
          reject({ success: false, message: error.message || "Failed to upload file to DMS." });
        }
      };
  
      reader.onerror = (error) => {
        reject({ success: false, message: "Error converting file to Base64 format." });
      };
    });
  };

  import axios from 'axios';

const api = axios.create({
  baseURL: 'https://localhost:7179/api',
  headers: {
    'Content-Type': 'application/json',
    'accept': '*/*',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface NominationItem {
  nominationId: number;
  nominationNo?: string;
  category?: string;
  employeeNo?: string;
  employeeName?: string;
  designation?: string;
  department?: string;
  email?: string;
  contactNo?: string;
  userId?: string;
  fy?: string;
  quarter?: string;
  status?: string;
  createdDate?: string;
  submittedDate?: string | null;
  initiative?: string;
  impactArea?: string;
  startDate?: string;
  completionDate?: string;
  problemDescription?: string;
  solutionImplemented?: string;
  costIncurred?: number;
  tangibleBenefits?: string;
  nominatedByEmpNo?: string;
  nominatedByName?: string;
  nominatedByDesignation?: string;
  approvedByEmpNo?: string;
  approvedByName?: string;
  approvedByDesignation?: string;
  hodRemarks?: string;
  reviewedBy?: string;
  reviewDate?: string | null;
  reviewRemarks?: string;
  supportingAttachmentUser?: string;
  supportingAttachmentHod?: string;
  [key: string]: any;
}

export interface ReviewPayload {
  nominationId: number;
  reviewStatus: 'Reviewed' | 'Need Correction' | 'Rejected' | 'Forwarded to CBO';
  reviewRemarks: string;
  updatedBy?: string;
}

// 1. Get All Nominations matching your exact endpoint path
export const getAllNominations = async (): Promise<NominationItem[]> => {
  const response = await api.get('/Data/GetAllNominations');
  return response.data?.data || [];
};

// 2. Fetch Single Nomination Details
export const getNominationById = async (nominationId: number): Promise<NominationItem> => {
  const response = await api.get(`/Data/GetNominationById?id=${nominationId}`);
  return response.data?.data || response.data;
};

// // 3. Submit BET Review Action
// export const submitBETReview = async (payload: ReviewPayload): Promise<any> => {
//   const response = await api.post('/Award/SubmitBETReview', payload);
//   return response.data;
// };

// 4. Download / Preview Document from DMS
export const getDmsDocument = async (fileRef: string): Promise<Blob> => {
  const response = await api.get(`/DMS/GET_FILE_DMS?fileRef=${fileRef}`, {
    responseType: 'blob',
  });
  return response.data;
};


const DMS_BASE64_ENDPOINT = 'https://localhost:7179/api/DMS/GetDMSImageBase64';

export const fetchDmsImageBase64 = async (documentId: string): Promise<string> => {
  const response = await fetch(`${DMS_BASE64_ENDPOINT}?DocumentID=${encodeURIComponent(documentId)}`, {
    method: 'GET',
    headers: { accept: '*/*' },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch attachment (status ${response.status})`);
  }

  const raw = await response.text();

  // Handle either a raw base64 string response or a JSON-wrapped one,
  // e.g. { data: "..." } / { base64: "..." } / { image: "..." }.
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'string') return parsed;
    return parsed?.data ?? parsed?.base64 ?? parsed?.image ?? raw;
  } catch {
    return raw;
  }
};

// Interfaces based on cURL payloads
export interface SubmitBetReviewPayload {
  nominationId: number;
  reviewStatus: string;
  reviewRemarks: string;
  reviewedBy: string;
}

export interface SubmitCboReviewPayload {
  nominationId: number;
  shortlistStatus: string;
  shortlistRemarks: string;
  shortlistedBy: string;
}

export const getAllNominationsDept = async (dept: string) => {
  const response = await axios.get('https://localhost:7179/api/Data/GetAllNominationsDept', {
    params: { Dept: dept },
  });
  const payload = response.data;
  // Force array output regardless of wrapper shape
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

// BET Review Endpoint
export const submitBetReview = async (payload: SubmitBetReviewPayload) => {
  const response = await axios.post(
    'https://localhost:7179/api/Data/SubmitBetReview',
    payload,
    {
      headers: {
        accept: '*/*',
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
};

// CBO Review Endpoint
export const submitCboReview = async (payload: SubmitCboReviewPayload) => {
  const response = await axios.post(
    'https://localhost:7179/api/Data/SubmitCboReview',
    payload,
    {
      headers: {
        accept: '*/*',
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
};
