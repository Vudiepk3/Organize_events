import { GITHUB_ATTIRE_REPO } from '../config/siteConfig';
import { AttireCategory, AttirePhoto } from '../types/attire';

import sampleAoDaiSilkRose from '../assets/images/aodai_silk_rose_1796290935125.jpg';
import sampleAoDaiJadeVelvet from '../assets/images/aodai_jade_velvet_1796290934287.jpg';
import sampleAoDaiIvoryPearl from '../assets/images/aodai_ivory_pearl_1796290959638.jpg';
import sampleDamVayChampagne from '../assets/images/dam_vay_champagne_1796290936378.jpg';
import sampleDamVayCrimson from '../assets/images/dam_vay_crimson_evening_1796290935245.jpg';
import sampleDamVaySage from '../assets/images/dam_vay_pastel_sage_1796290960915.jpg';

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|avif)$/i;
const GITHUB_ATTIRE_CACHE_KEY = 'sonnu_github_attire_cache_v3';
const GITHUB_CACHE_TTL_MS = 2 * 60 * 1000;

const BASE_RAW_URL = `https://raw.githubusercontent.com/${GITHUB_ATTIRE_REPO.owner}/${GITHUB_ATTIRE_REPO.repo}/${GITHUB_ATTIRE_REPO.branch}`;
const GITHUB_TREE_API_URL = `https://api.github.com/repos/${GITHUB_ATTIRE_REPO.owner}/${GITHUB_ATTIRE_REPO.repo}/git/trees/${GITHUB_ATTIRE_REPO.branch}?recursive=1`;

export const ATTIRE_CATEGORY_LABELS: Record<AttireCategory, string> = {
  aodai: 'Áo dài',
  dam_vay: 'Đầm - Váy',
};

const SAMPLE_AODAI_PHOTOS: AttirePhoto[] = [
  {
    id: 'sample-aodai-1',
    productCode: 'AD-001',
    title: 'Áo Dài Lụa Hồng Phấn Thêu Hoa Sen',
    category: 'aodai',
    categoryName: ATTIRE_CATEGORY_LABELS.aodai,
    imageUrl: sampleAoDaiSilkRose,
    source: 'sample',
    fileName: 'aodai_lua_hong_phan.jpg',
  },
  {
    id: 'sample-aodai-2',
    productCode: 'AD-002',
    title: 'Áo Dài Nhung Xanh Ngọc Đính Ngọc Trai',
    category: 'aodai',
    categoryName: ATTIRE_CATEGORY_LABELS.aodai,
    imageUrl: sampleAoDaiJadeVelvet,
    source: 'sample',
    fileName: 'aodai_nhung_xanh_ngoc.jpg',
  },
  {
    id: 'sample-aodai-3',
    productCode: 'AD-003',
    title: 'Áo Dài Cách Tân Tơ Tằm Kem Ngọc Trai',
    category: 'aodai',
    categoryName: ATTIRE_CATEGORY_LABELS.aodai,
    imageUrl: sampleAoDaiIvoryPearl,
    source: 'sample',
    fileName: 'aodai_to_tam_kem.jpg',
  },
];

const SAMPLE_DAM_VAY_PHOTOS: AttirePhoto[] = [
  {
    id: 'sample-damvay-1',
    productCode: 'DV-001',
    title: 'Đầm Lụa Satin Ánh Champagne Cổ Đổ',
    category: 'dam_vay',
    categoryName: ATTIRE_CATEGORY_LABELS.dam_vay,
    imageUrl: sampleDamVayChampagne,
    source: 'sample',
    fileName: 'dam_lua_champagne.jpg',
  },
  {
    id: 'sample-damvay-2',
    productCode: 'DV-002',
    title: 'Váy Dạ Hội Lụa Đỏ Rượu Vang Trễ Vai',
    category: 'dam_vay',
    categoryName: ATTIRE_CATEGORY_LABELS.dam_vay,
    imageUrl: sampleDamVayCrimson,
    source: 'sample',
    fileName: 'vay_da_hoi_do_ruou.jpg',
  },
  {
    id: 'sample-damvay-3',
    productCode: 'DV-003',
    title: 'Đầm Voan Xanh Bơ Dự Tiệc Sân Vườn',
    category: 'dam_vay',
    categoryName: ATTIRE_CATEGORY_LABELS.dam_vay,
    imageUrl: sampleDamVaySage,
    source: 'sample',
    fileName: 'dam_voan_xanh_bo.jpg',
  },
];

function parseProductMeta(
  category: AttireCategory,
  rawStem: string,
  index: number
): { productCode: string; title: string } {
  const prefix = category === 'aodai' ? 'AD' : 'DV';
  const defaultName = ATTIRE_CATEGORY_LABELS[category];
  const trimmed = rawStem.trim();

  // Trường hợp tên file chỉ là số (VD: 10.jpg, 86.jpg, 1.png)
  if (/^\d+$/.test(trimmed)) {
    const padded = trimmed.padStart(3, '0');
    return {
      productCode: `${prefix}-${padded}`,
      title: defaultName,
    };
  }

  // Trường hợp tên file có mã + tên (VD: AD012_Ao dai lua hong)
  const codeAndNameMatch = trimmed.match(/^([A-Za-z]{1,4}[-_]?\d{1,5})[\s_-]+(.+)$/);
  if (codeAndNameMatch) {
    const code = codeAndNameMatch[1].toUpperCase().replace(/_/g, '-');
    const cleanTitle = codeAndNameMatch[2].replace(/[_-]+/g, ' ').trim();
    return {
      productCode: code,
      title: cleanTitle || defaultName,
    };
  }

  // Trường hợp tên file mô tả chữ
  const cleanTitle = trimmed.replace(/[_-]+/g, ' ').trim();
  return {
    productCode: `${prefix}-${String(index + 1).padStart(3, '0')}`,
    title: cleanTitle || defaultName,
  };
}

function readGitHubCache(): { paths: string[]; timestamp: number } | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(GITHUB_ATTIRE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.paths)) {
      return {
        paths: parsed.paths,
        timestamp: Number(parsed.timestamp) || 0,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeGitHubCache(paths: string[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      GITHUB_ATTIRE_CACHE_KEY,
      JSON.stringify({ paths, timestamp: Date.now() })
    );
  } catch {
    // Ignore cache write errors
  }
}

function buildGitHubAttireItem(repoPath: string, index: number): AttirePhoto | null {
  const slashIdx = repoPath.indexOf('/');
  if (slashIdx === -1) return null;

  const folder = repoPath.slice(0, slashIdx) as keyof typeof GITHUB_ATTIRE_REPO.folders;
  const folderMeta = GITHUB_ATTIRE_REPO.folders[folder];
  if (!folderMeta) return null;

  const fileName = repoPath.slice(slashIdx + 1);
  if (!fileName || !IMAGE_EXT_REGEX.test(fileName)) return null;

  const rawStem = fileName.replace(IMAGE_EXT_REGEX, '') || `${index + 1}`;
  const { productCode, title } = parseProductMeta(folderMeta.category, rawStem, index);

  const encodedPath = repoPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  return {
    id: `gh-${folder}-${rawStem}-${index}`,
    productCode,
    title,
    category: folderMeta.category,
    categoryName: folderMeta.categoryName,
    imageUrl: `${BASE_RAW_URL}/${encodedPath}`,
    source: 'github',
    fileName,
  };
}

function resolveWithFallbackSamples(githubItems: AttirePhoto[]): AttirePhoto[] {
  const ghAoDai = githubItems.filter((item) => item.category === 'aodai');
  const ghDamVay = githubItems.filter((item) => item.category === 'dam_vay');

  return [
    ...(ghAoDai.length > 0 ? ghAoDai : SAMPLE_AODAI_PHOTOS),
    ...(ghDamVay.length > 0 ? ghDamVay : SAMPLE_DAM_VAY_PHOTOS),
  ];
}

export function getInitialAttirePhotos(): AttirePhoto[] {
  const cached = readGitHubCache();
  if (cached) {
    const githubItems = cached.paths
      .map((p, idx) => buildGitHubAttireItem(p, idx))
      .filter((item): item is AttirePhoto => item !== null);
    return resolveWithFallbackSamples(githubItems);
  }
  return resolveWithFallbackSamples([]);
}

export async function fetchAllAttirePhotos(): Promise<AttirePhoto[]> {
  const cached = readGitHubCache();
  if (cached && Date.now() - cached.timestamp < GITHUB_CACHE_TTL_MS) {
    const githubItems = cached.paths
      .map((p, idx) => buildGitHubAttireItem(p, idx))
      .filter((item): item is AttirePhoto => item !== null);
    return resolveWithFallbackSamples(githubItems);
  }

  try {
    const res = await fetch(GITHUB_TREE_API_URL, {
      headers: { Accept: 'application/vnd.github+json' },
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.tree)) {
        const prefixes = Object.keys(GITHUB_ATTIRE_REPO.folders).map((f) => `${f}/`);
        const paths: string[] = data.tree
          .filter(
            (entry: { type?: string; path?: string }) =>
              entry.type === 'blob' &&
              typeof entry.path === 'string' &&
              prefixes.some((prefix) => entry.path!.startsWith(prefix)) &&
              IMAGE_EXT_REGEX.test(entry.path)
          )
          .map((entry: { path: string }) => entry.path)
          .sort((a: string, b: string) => a.localeCompare(b, undefined, { numeric: true }));

        writeGitHubCache(paths);
        const githubItems = paths
          .map((p, idx) => buildGitHubAttireItem(p, idx))
          .filter((item): item is AttirePhoto => item !== null);
        return resolveWithFallbackSamples(githubItems);
      }
    }
  } catch (err) {
    console.warn('Không tải được danh sách ảnh trang phục từ GitHub API:', err);
  }

  return getInitialAttirePhotos();
}
