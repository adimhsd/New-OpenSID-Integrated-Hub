import { Head, useForm } from '@inertiajs/react';
import { ImagePlus, Save, Trash2 } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldHint, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { VillageProfile as VillageProfileType } from '@/types';

export default function VillageProfile({ profile }: { profile: VillageProfileType }) {
    const [preview, setPreview] = React.useState<string | null>(profile.logo_url);
    const initialSlides = Array.from({ length: 3 }, (_, i) => {
        const existing = profile.hero_slides_data?.[i];
        return {
            title: existing?.title ?? '',
            caption: existing?.caption ?? '',
            image: null as File | null,
            remove: false,
        };
    });
    const [slidePreviews, setSlidePreviews] = React.useState<Array<string | null>>(() =>
        Array.from({ length: 3 }, (_, i) => profile.hero_slides_data?.[i]?.image_url ?? null),
    );

    const form = useForm({
        nama_desa: profile.nama_desa ?? '',
        kode_desa: profile.kode_desa ?? '',
        kode_pos: profile.kode_pos ?? '',
        sebutan_desa: profile.sebutan_desa ?? 'Desa',
        sebutan_kepala_desa: profile.sebutan_kepala_desa ?? 'Kepala Desa',
        sebutan_wilayah_dusun: profile.sebutan_wilayah_dusun ?? 'Dusun',
        nama_kepala_desa: profile.nama_kepala_desa ?? '',
        nip_kepala_desa: profile.nip_kepala_desa ?? '',
        nama_kecamatan: profile.nama_kecamatan ?? '',
        kode_kecamatan: profile.kode_kecamatan ?? '',
        nama_camat: profile.nama_camat ?? '',
        nip_camat: profile.nip_camat ?? '',
        nama_kabupaten: profile.nama_kabupaten ?? '',
        kode_kabupaten: profile.kode_kabupaten ?? '',
        nama_provinsi: profile.nama_provinsi ?? '',
        kode_provinsi: profile.kode_provinsi ?? '',
        alamat_kantor: profile.alamat_kantor ?? '',
        email_desa: profile.email_desa ?? '',
        telepon_desa: profile.telepon_desa ?? '',
        whatsapp_desa: profile.whatsapp_desa ?? '',
        website_desa: profile.website_desa ?? '',
        visi: profile.visi ?? '',
        misi: profile.misi ?? '',
        tentang_desa: profile.tentang_desa ?? '',
        latitude: profile.latitude?.toString() ?? '',
        longitude: profile.longitude?.toString() ?? '',
        office_maps_url: profile.office_maps_url ?? '',
        area_maps_url: profile.area_maps_url ?? '',
        social_links: {
            facebook: profile.social_links?.facebook ?? '',
            instagram: profile.social_links?.instagram ?? '',
            youtube: profile.social_links?.youtube ?? '',
        },
        logo: null as File | null,
        remove_logo: false,
        hero_slides: initialSlides,
    });

    const formErrors = form.errors as Record<string, string | undefined>;

    const handleSlideImage = (index: number, e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        form.setData(
            'hero_slides',
            form.data.hero_slides.map((s, i) => (i === index ? { ...s, image: file, remove: false } : s)),
        );
        if (file) {
            const url = URL.createObjectURL(file);
            setSlidePreviews((prev) => prev.map((p, i) => (i === index ? url : p)));
        }
    };

    const handleRemoveSlide = (index: number) => {
        form.setData(
            'hero_slides',
            form.data.hero_slides.map((s, i) => (i === index ? { ...s, image: null, remove: true } : s)),
        );
        setSlidePreviews((prev) => prev.map((p, i) => (i === index ? null : p)));
    };

    const handleSlideText = (index: number, field: 'title' | 'caption', value: string) => {
        form.setData(
            'hero_slides',
            form.data.hero_slides.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
        );
    };

    const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        form.setData((prev) => ({ ...prev, logo: file, remove_logo: false }));
        if (file) {
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleRemoveLogo = () => {
        form.setData((prev) => ({ ...prev, logo: null, remove_logo: true }));
        setPreview(null);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/identitas-desa', {
            forceFormData: true,
            onSuccess: () => {
                form.setData('logo', null);
                form.setData('remove_logo', false);
                form.setData(
                    'hero_slides',
                    form.data.hero_slides.map((s) => ({ ...s, image: null, remove: false })),
                );
            },
        });
    };

    return (
        <DashboardLayout title="Identitas Desa">
            <Head title="Identitas Desa" />

            <form onSubmit={handleSubmit} className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Identitas Dasar &amp; Logo</CardTitle>
                        <CardDescription>
                            Data ini tampil di portal publik, kop surat, serta meta OpenGraph saat tautan dibagikan ke WhatsApp.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-input bg-muted">
                                {preview ? (
                                    <img src={preview} alt="Pratinjau logo desa" className="h-full w-full object-contain p-1" />
                                ) : (
                                    <ImagePlus className="h-7 w-7 text-muted-foreground" aria-hidden="true" />
                                )}
                            </div>
                            <div className="space-y-2">
                                <FieldLabel htmlFor="logo">Logo Resmi Desa</FieldLabel>
                                <div className="flex flex-wrap items-center gap-2">
                                    <input
                                        id="logo"
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={handleLogoChange}
                                        className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium file:text-foreground hover:file:bg-muted"
                                    />
                                    {preview && (
                                        <Button type="button" variant="outline" size="sm" onClick={handleRemoveLogo}>
                                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                            Hapus Logo
                                        </Button>
                                    )}
                                </div>
                                <FieldHint>Format PNG, JPG, atau WebP. Maksimal 2 MB.</FieldHint>
                                <FieldError message={form.errors.logo} />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="nama_desa" required>Nama Desa</FieldLabel>
                                <Input id="nama_desa" value={form.data.nama_desa} onChange={(e) => form.setData('nama_desa', e.target.value)} />
                                <FieldError message={form.errors.nama_desa} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="kode_desa">Kode Desa (Kemendagri)</FieldLabel>
                                <Input id="kode_desa" value={form.data.kode_desa} onChange={(e) => form.setData('kode_desa', e.target.value)} />
                                <FieldError message={form.errors.kode_desa} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="kode_pos">Kode Pos</FieldLabel>
                                <Input id="kode_pos" value={form.data.kode_pos} onChange={(e) => form.setData('kode_pos', e.target.value)} />
                                <FieldError message={form.errors.kode_pos} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="sebutan_desa" required>Sebutan Desa</FieldLabel>
                                <Input id="sebutan_desa" value={form.data.sebutan_desa} onChange={(e) => form.setData('sebutan_desa', e.target.value)} />
                                <FieldError message={form.errors.sebutan_desa} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="sebutan_kepala_desa" required>Sebutan Kepala Desa</FieldLabel>
                                <Input id="sebutan_kepala_desa" value={form.data.sebutan_kepala_desa} onChange={(e) => form.setData('sebutan_kepala_desa', e.target.value)} />
                                <FieldError message={form.errors.sebutan_kepala_desa} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="sebutan_wilayah_dusun" required>Sebutan Wilayah Dusun</FieldLabel>
                                <Input id="sebutan_wilayah_dusun" value={form.data.sebutan_wilayah_dusun} onChange={(e) => form.setData('sebutan_wilayah_dusun', e.target.value)} />
                                <FieldError message={form.errors.sebutan_wilayah_dusun} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="nama_kepala_desa">Nama Kepala Desa</FieldLabel>
                                <Input id="nama_kepala_desa" value={form.data.nama_kepala_desa} onChange={(e) => form.setData('nama_kepala_desa', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="nip_kepala_desa">NIP Kepala Desa (jika ada)</FieldLabel>
                                <Input id="nip_kepala_desa" value={form.data.nip_kepala_desa} onChange={(e) => form.setData('nip_kepala_desa', e.target.value)} />
                            </Field>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Wilayah Administratif Atasan</CardTitle>
                        <CardDescription>Kecamatan, Kabupaten/Kota, dan Provinsi.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <Field>
                            <FieldLabel htmlFor="nama_kecamatan" required>Kecamatan</FieldLabel>
                            <Input id="nama_kecamatan" value={form.data.nama_kecamatan} onChange={(e) => form.setData('nama_kecamatan', e.target.value)} />
                            <FieldError message={form.errors.nama_kecamatan} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="kode_kecamatan">Kode Kecamatan</FieldLabel>
                            <Input id="kode_kecamatan" value={form.data.kode_kecamatan} onChange={(e) => form.setData('kode_kecamatan', e.target.value)} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="nama_camat">Nama Camat</FieldLabel>
                            <Input id="nama_camat" value={form.data.nama_camat} onChange={(e) => form.setData('nama_camat', e.target.value)} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="nama_kabupaten" required>Kabupaten / Kota</FieldLabel>
                            <Input id="nama_kabupaten" value={form.data.nama_kabupaten} onChange={(e) => form.setData('nama_kabupaten', e.target.value)} />
                            <FieldError message={form.errors.nama_kabupaten} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="kode_kabupaten">Kode Kabupaten</FieldLabel>
                            <Input id="kode_kabupaten" value={form.data.kode_kabupaten} onChange={(e) => form.setData('kode_kabupaten', e.target.value)} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="nama_provinsi" required>Provinsi</FieldLabel>
                            <Input id="nama_provinsi" value={form.data.nama_provinsi} onChange={(e) => form.setData('nama_provinsi', e.target.value)} />
                            <FieldError message={form.errors.nama_provinsi} />
                        </Field>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Kontak, Lokasi &amp; Profil Publik</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="alamat_kantor">Alamat Kantor Desa</FieldLabel>
                            <Textarea id="alamat_kantor" rows={2} value={form.data.alamat_kantor} onChange={(e) => form.setData('alamat_kantor', e.target.value)} />
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Field>
                                <FieldLabel htmlFor="email_desa">Email Resmi</FieldLabel>
                                <Input id="email_desa" type="email" value={form.data.email_desa} onChange={(e) => form.setData('email_desa', e.target.value)} />
                                <FieldError message={form.errors.email_desa} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="telepon_desa">Telepon Kantor</FieldLabel>
                                <Input id="telepon_desa" value={form.data.telepon_desa} onChange={(e) => form.setData('telepon_desa', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="whatsapp_desa">WhatsApp Layanan Desa</FieldLabel>
                                <Input id="whatsapp_desa" value={form.data.whatsapp_desa} onChange={(e) => form.setData('whatsapp_desa', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="website_desa">Website</FieldLabel>
                                <Input id="website_desa" value={form.data.website_desa} onChange={(e) => form.setData('website_desa', e.target.value)} />
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="latitude">Latitude Kantor Desa</FieldLabel>
                                <Input id="latitude" value={form.data.latitude} onChange={(e) => form.setData('latitude', e.target.value)} placeholder="-6.9175000" />
                                <FieldError message={form.errors.latitude} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="longitude">Longitude Kantor Desa</FieldLabel>
                                <Input id="longitude" value={form.data.longitude} onChange={(e) => form.setData('longitude', e.target.value)} placeholder="108.4850000" />
                                <FieldError message={form.errors.longitude} />
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="office_maps_url">Tautan Google Maps Kantor Desa</FieldLabel>
                                <Input
                                    id="office_maps_url"
                                    value={form.data.office_maps_url}
                                    onChange={(e) => form.setData('office_maps_url', e.target.value)}
                                    placeholder="https://share.google/... atau kode iframe sematkan peta"
                                />
                                <FieldHint>Tampil di bagian Kontak Kantor Desa halaman /profil. Mendukung share.google, maps.app.goo.gl, URL google.com/maps, kode iframe sematkan peta, atau koordinat lat,lng.</FieldHint>
                                <FieldError message={formErrors.office_maps_url} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="area_maps_url">Tautan Google Maps Wilayah Desa</FieldLabel>
                                <Input
                                    id="area_maps_url"
                                    value={form.data.area_maps_url}
                                    onChange={(e) => form.setData('area_maps_url', e.target.value)}
                                    placeholder="https://share.google/... atau kode iframe sematkan peta"
                                />
                                <FieldHint>Tampil sebagai embed peta area desa di halaman /pembangunan. Untuk menampilkan batas wilayah persis di iframe, salin kode dari menu Bagikan → Sematkan peta di Google Maps.</FieldHint>
                                <FieldError message={formErrors.area_maps_url} />
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="tentang_desa">Ringkasan Tentang Desa</FieldLabel>
                            <Textarea id="tentang_desa" rows={3} value={form.data.tentang_desa} onChange={(e) => form.setData('tentang_desa', e.target.value)} />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="visi">Visi Desa</FieldLabel>
                            <Textarea id="visi" rows={2} value={form.data.visi} onChange={(e) => form.setData('visi', e.target.value)} />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="misi">Misi Desa</FieldLabel>
                            <Textarea id="misi" rows={4} value={form.data.misi} onChange={(e) => form.setData('misi', e.target.value)} />
                            <FieldHint>Tulis satu poin misi per baris.</FieldHint>
                        </Field>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Slider Foto Beranda (Maksimal 3 Foto)</CardTitle>
                        <CardDescription>
                            Foto suasana, lingkungan, atau potensi unggulan desa yang tampil sebagai slider utama di halaman beranda (rasio ideal 16:9 / lanskap).
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-5 lg:grid-cols-3">
                        {form.data.hero_slides.map((slide, idx) => (
                            <div key={idx} className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
                                <p className="font-heading text-sm font-bold text-foreground">Slide {idx + 1}</p>
                                <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-input bg-muted">
                                    {slidePreviews[idx] ? (
                                        <img
                                            src={slidePreviews[idx] as string}
                                            alt={`Pratinjau foto slider ${idx + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <ImagePlus className="h-7 w-7 text-muted-foreground" aria-hidden="true" />
                                    )}
                                </div>
                                <Field>
                                    <FieldLabel htmlFor={`slide_image_${idx}`}>Foto Slide {idx + 1}</FieldLabel>
                                    <input
                                        id={`slide_image_${idx}`}
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={(e) => handleSlideImage(idx, e)}
                                        className="block w-full text-xs text-muted-foreground file:mr-2 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-2.5 file:py-1.5 file:text-xs file:font-medium file:text-foreground hover:file:bg-muted"
                                    />
                                    <FieldHint>PNG, JPG, WebP maks. 4 MB (otomatis dikonversi WebP).</FieldHint>
                                    <FieldError message={formErrors[`hero_slides.${idx}.image`]} />
                                </Field>
                                {slidePreviews[idx] && (
                                    <Button type="button" variant="outline" size="sm" onClick={() => handleRemoveSlide(idx)}>
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        Hapus Foto
                                    </Button>
                                )}
                                <Field>
                                    <FieldLabel htmlFor={`slide_title_${idx}`}>Judul (Opsional)</FieldLabel>
                                    <Input
                                        id={`slide_title_${idx}`}
                                        value={slide.title}
                                        onChange={(e) => handleSlideText(idx, 'title', e.target.value)}
                                        placeholder="Contoh: Panorama Persawahan"
                                    />
                                    <FieldError message={formErrors[`hero_slides.${idx}.title`]} />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor={`slide_caption_${idx}`}>Keterangan Singkat (Opsional)</FieldLabel>
                                    <Input
                                        id={`slide_caption_${idx}`}
                                        value={slide.caption}
                                        onChange={(e) => handleSlideText(idx, 'caption', e.target.value)}
                                        placeholder="Deskripsi singkat lokasi..."
                                    />
                                    <FieldError message={formErrors[`hero_slides.${idx}.caption`]} />
                                </Field>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <div className="flex justify-end">
                    <Button type="submit" size="lg" disabled={form.processing}>
                        <Save className="h-4 w-4" aria-hidden="true" />
                        {form.processing ? 'Menyimpan...' : 'Simpan Identitas Desa'}
                    </Button>
                </div>
            </form>
        </DashboardLayout>
    );
}
