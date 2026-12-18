'use client';
import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { FiMapPin, FiUsers, FiSearch } from 'react-icons/fi';
import api from '@/api/axios';

export default function WilayahPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Semua');

  useEffect(() => {
    Promise.all([
      api.get('/members/public').catch(() => ({ data: [] })),
      api.get('/organization').catch(() => ({ data: [] })),
    ])
      .then(([membersRes, orgRes]) => {
        const merged = [...(orgRes.data || []), ...(membersRes.data || [])];
        setMembers(merged);
      })
      .finally(() => setLoading(false));
  }, []);

  const groupedByRegion = useMemo(() => {
    const map = new Map();
    for (const item of members) {
      const regionName = (item.region || '').trim() || 'Lainnya';
      if (!map.has(regionName)) map.set(regionName, []);
      map.get(regionName).push(item);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'id'));
  }, [members]);

  const regions = useMemo(() => groupedByRegion.map(([name]) => name), [groupedByRegion]);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return groupedByRegion
      .filter(([region]) => selectedRegion === 'Semua' || region === selectedRegion)
      .map(([region, items]) => {
        const filteredItems = q
          ? items.filter(
              (m) =>
                m.full_name?.toLowerCase().includes(q) ||
                m.job_title?.toLowerCase().includes(q) ||
                region.toLowerCase().includes(q)
            )
          : items;
        return [region, filteredItems];
      })
      .filter(([, items]) => items.length > 0);
  }, [groupedByRegion, selectedRegion, search]);

  return (
    <section className="container" style={{ paddingTop: '110px', paddingBottom: '70px' }}>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ marginBottom: 8 }}>Sebaran Wilayah & Daerah</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: 680 }}>
          Daftar wilayah kepengurusan dan sebaran anggota aktif organisasi di berbagai daerah.
        </p>
      </div>

      {/* Ringkasan & Filter */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 28 }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
          <FiSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari wilayah, nama, atau jabatan..."
            style={{
              width: '100%',
              padding: '10px 14px 10px 38px',
              borderRadius: 10,
              border: '1.5px solid #e5e7eb',
              fontSize: 14,
              outline: 'none',
            }}
          />
        </div>

        <select
          value={selectedRegion}
          onChange={(e) => setSelectedRegion(e.target.value)}
          style={{
            padding: '10px 14px',
            borderRadius: 10,
            border: '1.5px solid #e5e7eb',
            fontSize: 14,
            background: '#fff',
          }}
        >
          <option value="Semua">Semua Wilayah ({regions.length})</option>
          {regions.map((reg) => (
            <option key={reg} value={reg}>
              {reg}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Memuat data wilayah...</p>
      ) : filteredGroups.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>Belum ada data wilayah yang sesuai.</p>
      ) : (
        <div style={{ display: 'grid', gap: 28 }}>
          {filteredGroups.map(([regionName, items]) => (
            <div
              key={regionName}
              style={{
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: 16,
                padding: 24,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0, color: 'var(--primary-dark)' }}>
                  <FiMapPin /> {regionName}
                </h3>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#047857', background: '#ecfdf5', padding: '4px 12px', borderRadius: 999 }}>
                  <FiUsers /> {items.length} Anggota / Pengurus
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
                {items.map((person, idx) => (
                  <div
                    key={`${person.id || idx}-${person.full_name}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      borderRadius: 12,
                      background: '#f9fafb',
                      border: '1px solid #f3f4f6',
                    }}
                  >
                    <Image
                      src={person.photo_url || '/logo-himala.png'}
                      alt={person.full_name}
                      width={46}
                      height={46}
                      style={{ borderRadius: '50%', objectFit: 'cover', flexShrink: 0, background: '#e5e7eb' }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {person.full_name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {person.job_title || 'Anggota'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
