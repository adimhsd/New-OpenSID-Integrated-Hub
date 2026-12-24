<?php

namespace App\Enums;

enum UserRole: string
{
    case SUPER_ADMIN = 'super_admin';
    case VILLAGE_ADMIN = 'village_admin';
    case UMKM_OWNER = 'umkm_owner';
    case BUMDES_MANAGER = 'bumdes_manager';
    case KDMP_MANAGER = 'kdmp_manager';

    public function label(): string
    {
        return match ($this) {
            self::SUPER_ADMIN => 'Super Admin',
            self::VILLAGE_ADMIN => 'Administrator Desa',
            self::UMKM_OWNER => 'Pemilik UMKM',
            self::BUMDES_MANAGER => 'Pengelola BUMDes',
            self::KDMP_MANAGER => 'Pengelola KDMP',
        };
    }

    public function dashboardPath(): string
    {
        return match ($this) {
            self::SUPER_ADMIN, self::VILLAGE_ADMIN => '/admin',
            self::UMKM_OWNER => '/pasar-umkm/kelola',
            self::BUMDES_MANAGER => '/bumdes/kelola',
            self::KDMP_MANAGER => '/kdmp/kelola',
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $role) => ['value' => $role->value, 'label' => $role->label()],
            self::cases(),
        );
    }
}
