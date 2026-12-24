export interface AuthUser {
    id: number;
    name: string;
    username: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    roles: string[];
    role_label: string;
    dashboard_url: string;
}

export interface VillageSummary {
    nama_desa: string;
    sebutan_desa: string;
    sebutan_kepala_desa: string;
    sebutan_wilayah_dusun: string;
    nama_kecamatan: string;
    nama_kabupaten: string;
    nama_provinsi: string;
    alamat_kantor: string | null;
    email_desa: string | null;
    telepon_desa: string | null;
    whatsapp_desa: string | null;
    logo_url: string | null;
}

export interface VillageProfile extends VillageSummary {
    id: number;
    kode_desa: string | null;
    kode_pos: string | null;
    nama_kepala_desa: string | null;
    nip_kepala_desa: string | null;
    kode_kecamatan: string | null;
    nama_camat: string | null;
    nip_camat: string | null;
    kode_kabupaten: string | null;
    kode_provinsi: string | null;
    website_desa: string | null;
    visi: string | null;
    misi: string | null;
    tentang_desa: string | null;
    logo_path: string | null;
    latitude: number | null;
    longitude: number | null;
    social_links: {
        facebook?: string | null;
        instagram?: string | null;
        youtube?: string | null;
    } | null;
}

export interface SharedProps {
    auth: {
        user: AuthUser | null;
    };
    village: VillageSummary;
    flash: {
        success?: string | null;
        error?: string | null;
    };
    [key: string]: unknown;
}

export interface RtItem {
    id: number;
    rw_id: number;
    nomor: string;
    ketua_rt_nama: string | null;
    urut: number;
}

export interface RwItem {
    id: number;
    dusun_id: number;
    nomor: string;
    ketua_rw_nama: string | null;
    urut: number;
    rts: RtItem[];
}

export interface DusunItem {
    id: number;
    nama: string;
    kepala_dusun_nama: string | null;
    urut: number;
    keterangan: string | null;
    rws_count: number;
    rts_count: number;
    rws: RwItem[];
}

export interface RoleOption {
    value: string;
    label: string;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
}
