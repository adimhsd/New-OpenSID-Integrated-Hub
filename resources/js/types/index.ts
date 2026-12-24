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

export interface HeroSlideSlot {
    index: number;
    image_url: string | null;
    title: string | null;
    caption: string | null;
}

export interface ActiveHeroSlide {
    image_url: string;
    title: string | null;
    caption: string | null;
}

export interface GoogleMapPayload {
    embed_url: string | null;
    open_url: string | null;
    latitude?: number | null;
    longitude?: number | null;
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
    office_maps_url?: string | null;
    area_maps_url?: string | null;
    hero_slides_data?: HeroSlideSlot[];
    social_links: {
        facebook?: string | null;
        instagram?: string | null;
        youtube?: string | null;
    } | null;
}

export interface SharedProps {
    appName?: string;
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
    unit: 'pemerintah_desa' | 'bpd' | 'lpm' | 'karang_taruna' | 'pkk';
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
    social_media_url: string | null;
    social_media_label?: string | null;
    logo_url: string | null;
    cover_url: string | null;
    latitude: number | null;
    longitude: number | null;
    maps_url?: string | null;
    maps_open_url?: string | null;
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

export interface RtOptionItem {
    id: number;
    label: string;
}

export interface PopulationLookupsType {
    genders: RoleOption[];
    religions: string[];
    educations: string[];
    occupations: string[];
    marital_statuses: string[];
    blood_types: string[];
    citizenships: string[];
    social_classes: string[];
    resident_types: RoleOption[];
    status_dasar: RoleOption[];
    shdk: RoleOption[];
    rtm_relations: RoleOption[];
    group_categories: string[];
    event_types: RoleOption[];
    death_causes: string[];
}

export interface ResidentEventItem {
    id: number;
    resident_id: number;
    resident?: { id: number; nik: string; nama: string; status_dasar: string } | null;
    family?: { id: number; no_kk: string } | null;
    target_family?: { id: number; no_kk: string } | null;
    recorder?: { id: number; name: string } | null;
    event_type: string;
    event_label: string;
    previous_status: string | null;
    new_status: string;
    event_date: string;
    report_date: string;
    destination_address: string | null;
    death_cause: string | null;
    notes: string | null;
}

export interface ResidentItem {
    id: number;
    nik: string;
    nama: string;
    family_id: number | null;
    family?: { id: number; no_kk: string } | null;
    no_kk_sebelumnya: string | null;
    shdk: string;
    shdk_label: string;
    household_id: number | null;
    rtm_hubungan: string | null;
    rt_id: number | null;
    wilayah_label: string | null;
    jenis_kelamin: 'L' | 'P';
    tempat_lahir: string;
    tanggal_lahir: string;
    age: number | null;
    agama: string;
    pendidikan: string;
    pekerjaan: string;
    status_kawin: string;
    golongan_darah: string;
    kewarganegaraan: string;
    nama_ayah: string | null;
    nik_ayah: string | null;
    nama_ibu: string | null;
    nik_ibu: string | null;
    alamat: string | null;
    telepon: string | null;
    email: string | null;
    foto_url: string | null;
    status_penduduk: string;
    status_dasar: string;
    status_dasar_label: string;
    catatan: string | null;
    events?: ResidentEventItem[];
}

export interface FamilyItem {
    id: number;
    no_kk: string;
    kepala_keluarga_id: number | null;
    kepala_keluarga?: { id: number; nik: string; nama: string; status_dasar?: string } | null;
    rt_id: number | null;
    rt?: { id: number; nomor: string; rw?: { nomor: string; dusun?: { nama: string } } } | null;
    alamat: string | null;
    kelas_sosial: string | null;
    is_active: boolean;
    living_members_count?: number;
    members?: ResidentItem[];
}

export interface HouseholdItem {
    id: number;
    no_rtm: string;
    kepala_rtm_id: number | null;
    kepala_rumah_tangga?: { id: number; nik: string; nama: string } | null;
    rt_id: number | null;
    alamat: string | null;
    bdt_number: string | null;
    is_active: boolean;
    living_members_count?: number;
    members?: Array<{ id: number; nik: string; nama: string; rtm_hubungan: string | null; status_dasar: string }>;
}

export interface CommunityGroupItem {
    id: number;
    nama: string;
    kode: string;
    kategori: string;
    ketua_resident_id: number | null;
    ketua?: { id: number; nik: string; nama: string } | null;
    keterangan: string | null;
    is_active: boolean;
    members_count?: number;
    members?: Array<{ id: number; nik: string; nama: string; pivot?: { jabatan: string; no_anggota: string | null } }>;
}

// M5 — Statistik, APBDes, Pembangunan & Bantuan Sosial
export interface StatRow {
    label: string;
    male: number;
    female: number;
    total: number;
}

export interface StatCategory {
    key: string;
    title: string;
    rows: StatRow[];
}

export type BudgetType = 'pendapatan' | 'belanja' | 'pembiayaan_masuk' | 'pembiayaan_keluar';

export interface BudgetItemType {
    id: number;
    year: number;
    type: BudgetType;
    code: string | null;
    name: string;
    budget: number;
    realization: number;
}

export interface BudgetPair {
    budget: number;
    realization: number;
}

export interface BudgetSummary {
    totals: Record<BudgetType, BudgetPair>;
    surplus: BudgetPair;
    netto: BudgetPair;
    silpa: BudgetPair;
}

export interface DevelopmentPhotoItem {
    id: number;
    development_project_id: number;
    image_url: string | null;
    progress: number;
    caption: string | null;
    taken_at: string | null;
}

export interface DevelopmentProjectItem {
    id: number;
    name: string;
    description: string | null;
    dusun_id: number | null;
    dusun?: { id: number; nama: string } | null;
    location: string | null;
    year: number;
    budget_source: string;
    budget: number;
    volume: string | null;
    implementer: string | null;
    start_date: string | null;
    end_date: string | null;
    progress: number;
    latitude: number | null;
    longitude: number | null;
    is_published: boolean;
    photos: DevelopmentPhotoItem[];
}

export type AidTargetType = 'penduduk' | 'keluarga' | 'rtm' | 'kelompok';

export interface AidProgramItem {
    id: number;
    name: string;
    target_type: AidTargetType;
    target_label: string;
    source: string;
    description?: string | null;
    start_date: string | null;
    end_date: string | null;
    is_active?: boolean;
    recipients_count?: number;
}

export interface AidRecipientItem {
    id: number;
    identifier: string;
    name: string;
    card_number: string | null;
    notes: string | null;
}

export function percent(part: number, whole: number): number {
    return whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0;
}

// M6 — Layanan Surat Digital & Portal Layanan Mandiri
export interface LetterExtraField {
    key: string;
    label: string;
    required?: boolean;
}

export interface LetterTypeItem {
    id: number;
    name: string;
    slug: string;
    classification_code: string;
    template: string;
    extra_fields: LetterExtraField[] | null;
    requirements: string | null;
    is_mandiri_enabled: boolean;
    is_active: boolean;
    letters_count?: number;
}

export type LetterStatus = 'diajukan' | 'diverifikasi' | 'selesai' | 'ditolak';

export interface LetterSignerOption {
    id: number;
    name: string;
    jabatan: string;
    signing_role: 'kades' | 'sekdes_an' | 'ub';
}

export interface AdminLetterItem {
    id: number;
    letter_type_id: number;
    type?: { id: number; name: string } | null;
    resident_id: number;
    resident?: { id: number; nik: string; nama: string } | null;
    source: 'admin' | 'mandiri';
    status: LetterStatus;
    status_label: string;
    purpose: string;
    form_data: Record<string, string> | null;
    attachments: string[] | null;
    number: string | null;
    rejection_reason: string | null;
    verified_at: string | null;
    issued_at: string | null;
    created_at: string | null;
    processor?: { id: number; name: string } | null;
    verify_url?: string | null;
}

export interface MandiriFamilyMember {
    nama: string;
    shdk: string;
    umur: number | null;
}

export interface MandiriResident {
    nama: string;
    nik: string;
    no_kk: string | null;
    ttl: string;
    jenis_kelamin: string;
    agama: string;
    pekerjaan: string;
    status_kawin: string;
    alamat: string | null;
    wilayah: string | null;
    family: MandiriFamilyMember[] | null;
}

export interface MandiriLetterItem {
    id: number;
    letter_type_id: number;
    type?: { id: number; name: string } | null;
    status: LetterStatus;
    status_label: string;
    purpose: string;
    number: string | null;
    rejection_reason: string | null;
    issued_at: string | null;
    created_at: string | null;
}

export interface VerifiedLetterPublic {
    type: string;
    number: string;
    issued_at: string | null;
    name: string;
    nik: string;
    signer: string | null;
    signer_title: string;
}

// M7 — Laporan Bulanan Kependudukan (Setara OpenSID)
export interface MonthlyPopulationRow {
    key: 'awal' | 'lahir' | 'masuk' | 'mati' | 'pindah' | 'hilang' | 'akhir';
    label: string;
    wni_l: number;
    wni_p: number;
    wna_l: number;
    wna_p: number;
    total_l: number;
    total_p: number;
    total: number;
}

export interface MonthlyPopulationReportType {
    year: number;
    month: number;
    rows: MonthlyPopulationRow[];
    active_families: {
        kk_l: number;
        kk_p: number;
        total: number;
    };
}
