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

export interface OfficialItem {
    id: number;
    name: string;
    jabatan: string;
    unit: 'pemerintah_desa' | 'bpd' | 'lpm';
    nip: string | null;
    niap: string | null;
    pendidikan: string | null;
    telepon: string | null;
    photo_url: string | null;
    signing_role: 'none' | 'kades' | 'sekdes_an' | 'ub';
    urut: number;
    is_active: boolean;
}

export interface ArticleCategoryItem {
    id: number;
    name: string;
    slug: string;
    articles_count?: number;
}

export interface ArticleItem {
    id: number;
    category_id: number | null;
    category?: { id: number; name: string; slug?: string } | null;
    author?: { id: number; name: string } | null;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string;
    cover_url: string | null;
    is_featured: boolean;
    is_published: boolean;
    published_at: string | null;
    views_count: number;
    created_at?: string;
}

export interface AgendaItem {
    id: number;
    title: string;
    description: string | null;
    location: string | null;
    organizer: string | null;
    start_at: string;
    end_at: string | null;
    is_published: boolean;
}

export interface GalleryItemType {
    id: number;
    title: string;
    album: string;
    caption: string | null;
    image_url: string | null;
    event_date: string | null;
    urut: number;
    is_published: boolean;
}

export interface PublicDocumentItem {
    id: number;
    title: string;
    description: string | null;
    ppid_category: 'berkala' | 'serta_merta' | 'setiap_saat' | 'dikecualikan';
    ppid_label: string;
    document_type: string;
    type_label: string;
    nomor_dokumen: string | null;
    year: number;
    original_name: string | null;
    file_size: number | null;
    file_ext: string | null;
    downloads_count: number;
    is_published: boolean;
    published_at: string | null;
}

export interface PublicComplaintItem {
    ticket_code: string;
    reporter_name: string;
    category: string;
    subject: string;
    message: string;
    location: string | null;
    photo_url: string | null;
    status: 'waiting' | 'processing' | 'resolved' | 'rejected';
    status_label: string;
    admin_response: string | null;
    responded_at: string | null;
    created_at: string | null;
}

export interface AdminComplaintItem extends PublicComplaintItem {
    id: number;
    reporter_nik: string | null;
    reporter_phone: string;
    is_anonymous: boolean;
    is_public: boolean;
    responder?: { id: number; name: string } | null;
}

export function formatDateId(iso: string | null | undefined, withTime = false): string {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    });
}

export function formatBytes(bytes: number | null | undefined): string {
    if (!bytes || bytes <= 0) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface ProductCategoryItem {
    id: number;
    name: string;
    slug: string;
    urut?: number;
    is_active?: boolean;
    products_count?: number;
}

export interface ProductImageItem {
    id: number;
    product_id: number;
    image_path: string;
    image_url: string | null;
    urut: number;
}

export interface BusinessUnitItem {
    id: number;
    owner_user_id: number | null;
    dusun_id: number | null;
    dusun?: { id: number; nama: string } | null;
    owner?: { id: number; name: string; username: string; email: string } | null;
    type: 'umkm' | 'bumdes' | 'kdmp';
    channel_label: string;
    name: string;
    slug: string;
    owner_display_name: string | null;
    description: string | null;
    address: string | null;
    whatsapp_number: string;
    logo_url: string | null;
    cover_url: string | null;
    latitude: number | null;
    longitude: number | null;
    verification_status: 'pending' | 'approved' | 'rejected' | 'suspended';
    status_label: string;
    rejection_reason: string | null;
    is_active: boolean;
    public_url: string;
    products_count?: number;
}

export interface ProductItem {
    id: number;
    business_unit_id: number;
    business_unit?: BusinessUnitItem;
    category_id: number | null;
    category?: { id: number; name: string; slug?: string } | null;
    name: string;
    slug: string;
    description: string | null;
    price: number;
    discount_price: number | null;
    effective_price: number;
    unit: string;
    stock_qty: number | null;
    availability_status: 'available' | 'limited' | 'preorder' | 'out_of_stock';
    availability_label: string;
    approval_status: 'pending' | 'approved' | 'rejected';
    approval_label: string;
    rejection_reason: string | null;
    is_featured: boolean;
    is_active: boolean;
    wa_click_count: number;
    views_count: number;
    primary_image_url: string | null;
    public_url: string;
    images?: ProductImageItem[];
}

export function formatRupiah(amount: number | null | undefined): string {
    return `Rp${Number(amount ?? 0).toLocaleString('id-ID')}`;
}
