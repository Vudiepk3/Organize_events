import { GITHUB_PHOTO_REPO } from '../config/siteConfig';
import { MarqueeCategory, WeddingPhoto } from '../types/wedding';

/**
 * =========================================================================
 * TỰ ĐỘNG ĐỌC ẢNH TRỰC TIẾP TỪ GITHUB REPO (KHÔNG CẦN FILE JSON)
 * =========================================================================
 * - Quét trực tiếp thư mục `rap-dam-cuoi/` và `rap-an-hoi/` từ kho GitHub:
 *   https://github.com/Vudiepk3/assets_organize_events
 * - Tự động nhận diện đuôi ảnh (.png, .jpg, .jpeg, .webp, .gif...)
 * - Tự động lấy `id` từ tên file (VD: 0053.jpg -> id: "0053")
 * - Tự động ghép URL chuẩn:
 *   https://raw.githubusercontent.com/Vudiepk3/assets_organize_events/main/<folder>/<filename>
 * - Khi bạn upload ảnh mới lên GitHub repo ảnh, web tự động cập nhật mà KHÔNG cần sửa JSON hay build lại!
 */

const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|avif)$/i;
const CACHE_KEY = 'sonnu_github_photos_cache_v1';
const CACHE_TTL_MS = 2 * 60 * 1000; // Làm mới tự động mỗi 2 phút

const BASE_RAW_URL = `https://raw.githubusercontent.com/${GITHUB_PHOTO_REPO.owner}/${GITHUB_PHOTO_REPO.repo}/${GITHUB_PHOTO_REPO.branch}`;
const GITHUB_TREE_API_URL = `https://api.github.com/repos/${GITHUB_PHOTO_REPO.owner}/${GITHUB_PHOTO_REPO.repo}/git/trees/${GITHUB_PHOTO_REPO.branch}?recursive=1`;

const DEFAULT_FEATURES = [
  'Khung nhôm truss an toàn chịu lực',
  'Vải lụa cao cấp dập sóng tinh tế',
  'Hoa trang trí phong cách sang trọng',
  'Thi công đúng tiến độ cam kết',
];

// Danh sách dự phòng gọn nhẹ (chỉ dùng khi offline hoặc GitHub API tạm giới hạn IP dùng chung)
const FALLBACK_PHOTO_PATHS = `
rap-dam-cuoi/0002.png
rap-dam-cuoi/0005.jpg
rap-dam-cuoi/0015.jpg
rap-dam-cuoi/0018.jpg
rap-dam-cuoi/0022.jpg
rap-dam-cuoi/0027.jpg
rap-dam-cuoi/0034.jpg
rap-dam-cuoi/0041.jpg
rap-dam-cuoi/0044.jpg
rap-dam-cuoi/0048.jpg
rap-dam-cuoi/0053.jpg
rap-an-hoi/0003.png
rap-an-hoi/0066.jpg
rap-an-hoi/0083.jpg
rap-an-hoi/0124.jpg
rap-an-hoi/0416.png
rap-an-hoi/0465.png
rap-an-hoi/0479.png
rap-an-hoi/0495.png
rap-an-hoi/0498.png
rap-an-hoi/0501.png
rap-an-hoi/0510.png
rap-an-hoi/0516.png
rap-an-hoi/0519.png
rap-an-hoi/0522.png
rap-an-hoi/0528.png
rap-an-hoi/0534.png
rap-an-hoi/0543.png
rap-an-hoi/0555.png
rap-an-hoi/0622.png
rap-an-hoi/0678.png
rap-an-hoi/0706.png
rap-an-hoi/0719.png
rap-an-hoi/0725.png
rap-an-hoi/0727.png
rap-an-hoi/0729.png
rap-an-hoi/0749.jpg
rap-an-hoi/0752.jpg
rap-an-hoi/0754.png
rap-an-hoi/0760.png
rap-an-hoi/0772.jpg
rap-an-hoi/0802.jpg
rap-dam-cuoi/0055.jpg
rap-dam-cuoi/0060.jpg
rap-dam-cuoi/0062.jpg
rap-dam-cuoi/0064.jpg
rap-dam-cuoi/0067.jpg
rap-dam-cuoi/0071.jpg
rap-dam-cuoi/0076.jpg
rap-dam-cuoi/0080.jpg
rap-dam-cuoi/0088.jpg
rap-dam-cuoi/0091.jpg
rap-dam-cuoi/0099.jpg
rap-dam-cuoi/0102.jpg
rap-dam-cuoi/0105.jpg
rap-dam-cuoi/0108.jpg
rap-dam-cuoi/0114.jpg
rap-dam-cuoi/0117.jpg
rap-dam-cuoi/0121.jpg
rap-dam-cuoi/0127.jpg
rap-dam-cuoi/0130.jpg
rap-dam-cuoi/0133.jpg
rap-dam-cuoi/0139.jpg
rap-dam-cuoi/0142.jpg
rap-dam-cuoi/0145.jpg
rap-dam-cuoi/0146.jpg
rap-dam-cuoi/0148.jpg
rap-dam-cuoi/0151.jpg
rap-dam-cuoi/0154.jpg
rap-dam-cuoi/0158.jpg
rap-dam-cuoi/0162.jpg
rap-dam-cuoi/0165.jpg
rap-dam-cuoi/0168.jpg
rap-dam-cuoi/0171.jpg
rap-dam-cuoi/0174.jpg
rap-dam-cuoi/0184.jpg
rap-dam-cuoi/0188.jpg
rap-dam-cuoi/0192.jpg
rap-dam-cuoi/0196.jpg
rap-dam-cuoi/0200.jpg
rap-dam-cuoi/0202.jpg
rap-dam-cuoi/0206.jpg
rap-dam-cuoi/0210.jpg
rap-dam-cuoi/0213.jpg
rap-dam-cuoi/0217.jpg
rap-dam-cuoi/0219.jpg
rap-dam-cuoi/0221.jpg
rap-dam-cuoi/0228.jpg
rap-dam-cuoi/0234.jpg
rap-dam-cuoi/0252.jpg
rap-dam-cuoi/0257.png
rap-dam-cuoi/0272.png
rap-dam-cuoi/0280.png
rap-dam-cuoi/0286.png
rap-dam-cuoi/0291.jpg
rap-dam-cuoi/0295.png
rap-dam-cuoi/0297.jpg
rap-dam-cuoi/0302.jpg
rap-dam-cuoi/0307.png
rap-dam-cuoi/0310.jpg
rap-dam-cuoi/0314.jpg
rap-dam-cuoi/0322.png
rap-dam-cuoi/0349.png
rap-dam-cuoi/0361.png
rap-dam-cuoi/0366.png
rap-dam-cuoi/0380.png
rap-dam-cuoi/0384.png
rap-dam-cuoi/0388.png
rap-dam-cuoi/0392.png
rap-dam-cuoi/0396.png
rap-dam-cuoi/0404.png
rap-dam-cuoi/0412.png
rap-dam-cuoi/0422.png
rap-dam-cuoi/0426.png
rap-dam-cuoi/0429.png
rap-dam-cuoi/0433.png
rap-dam-cuoi/0460.png
rap-dam-cuoi/0463.png
rap-dam-cuoi/0467.jpg
rap-dam-cuoi/0473.jpg
rap-dam-cuoi/0477.jpg
rap-dam-cuoi/0481.jpg
rap-dam-cuoi/0485.jpg
rap-dam-cuoi/0487.png
rap-dam-cuoi/0489.jpg
rap-dam-cuoi/0491.png
rap-dam-cuoi/0493.jpg
rap-dam-cuoi/0507.png
rap-dam-cuoi/0513.png
rap-dam-cuoi/0525.png
rap-dam-cuoi/0531.png
rap-dam-cuoi/0540.png
rap-dam-cuoi/0549.png
rap-dam-cuoi/0557.png
rap-dam-cuoi/0564.png
rap-dam-cuoi/0569.png
rap-dam-cuoi/0572.png
rap-dam-cuoi/0575.png
rap-dam-cuoi/0578.png
rap-dam-cuoi/0586.png
rap-dam-cuoi/0588.png
rap-dam-cuoi/0590.png
rap-dam-cuoi/0592.png
rap-dam-cuoi/0594.png
rap-dam-cuoi/0596.png
rap-dam-cuoi/0598.png
rap-dam-cuoi/0600.png
rap-dam-cuoi/0602.png
rap-dam-cuoi/0604.png
rap-dam-cuoi/0606.png
rap-dam-cuoi/0608.png
rap-dam-cuoi/0610.png
rap-dam-cuoi/0612.png
rap-dam-cuoi/0618.png
rap-dam-cuoi/0620.png
rap-dam-cuoi/0624.png
rap-dam-cuoi/0626.png
rap-dam-cuoi/0630.png
rap-dam-cuoi/0632.png
rap-dam-cuoi/0634.png
rap-dam-cuoi/0636.png
rap-dam-cuoi/0638.png
rap-dam-cuoi/0639.png
rap-dam-cuoi/0640.png
rap-dam-cuoi/0641.png
rap-dam-cuoi/0642.png
rap-dam-cuoi/0643.png
rap-dam-cuoi/0644.png
rap-dam-cuoi/0645.png
rap-dam-cuoi/0646.png
rap-dam-cuoi/0648.png
rap-dam-cuoi/0650.png
rap-dam-cuoi/0652.png
rap-dam-cuoi/0654.png
rap-dam-cuoi/0656.png
rap-dam-cuoi/0660.jpg
rap-dam-cuoi/0662.png
rap-dam-cuoi/0664.jpg
rap-dam-cuoi/0666.jpg
rap-dam-cuoi/0668.png
rap-dam-cuoi/0670.jpg
rap-dam-cuoi/0672.png
rap-dam-cuoi/0674.png
rap-dam-cuoi/0676.png
rap-dam-cuoi/0680.png
rap-dam-cuoi/0682.png
rap-dam-cuoi/0686.png
rap-dam-cuoi/0689.png
rap-dam-cuoi/0700.png
rap-dam-cuoi/0702.png
rap-dam-cuoi/0704.png
rap-dam-cuoi/0708.png
rap-dam-cuoi/0710.png
rap-dam-cuoi/0712.png
rap-dam-cuoi/0721.jpg
rap-dam-cuoi/0723.png
rap-dam-cuoi/0733.png
rap-dam-cuoi/0735.png
rap-dam-cuoi/0739.png
rap-dam-cuoi/0740.png
rap-dam-cuoi/0747.png
rap-dam-cuoi/0748.jpg
rap-dam-cuoi/0750.png
rap-dam-cuoi/0755.png
rap-dam-cuoi/0761.jpg
rap-dam-cuoi/0762.png
rap-dam-cuoi/0763.png
rap-dam-cuoi/0770.jpg
rap-dam-cuoi/0776.jpg
rap-dam-cuoi/0777.jpg
rap-dam-cuoi/0780.jpg
rap-dam-cuoi/0781.jpg
rap-dam-cuoi/0782.jpg
rap-dam-cuoi/0783.jpg
rap-dam-cuoi/0784.jpg
rap-dam-cuoi/0785.jpg
rap-dam-cuoi/0786.jpg
rap-dam-cuoi/0787.jpg
rap-dam-cuoi/0788.jpg
rap-dam-cuoi/0789.jpg
rap-dam-cuoi/0791.jpg
rap-dam-cuoi/0793.jpg
rap-dam-cuoi/0794.jpg
rap-dam-cuoi/0795.jpg
rap-dam-cuoi/0797.jpg
rap-dam-cuoi/0798.jpg
rap-dam-cuoi/0799.jpg
rap-dam-cuoi/0800.jpg
rap-dam-cuoi/0801.jpg
rap-dam-cuoi/0803.jpg
rap-dam-cuoi/0804.jpg
rap-dam-cuoi/0806.jpg
rap-dam-cuoi/0807.jpg
rap-dam-cuoi/0808.jpg
rap-dam-cuoi/0812.png
rap-dam-cuoi/0813.jpg
rap-dam-cuoi/0815.png
rap-dam-cuoi/0817.png
rap-dam-cuoi/0818.png
rap-dam-cuoi/0821.jpg
rap-dam-cuoi/0822.png
rap-dam-cuoi/0823.png
rap-dam-cuoi/0830.jpg
rap-dam-cuoi/0835.png
rap-dam-cuoi/0836.jpg
rap-dam-cuoi/0837.jpg
rap-dam-cuoi/0841.png
rap-dam-cuoi/Crimson and Ivory Wedding Stage.png
rap-dam-cuoi/Crimson Floral HC Wedding Backdrop.png
rap-dam-cuoi/Elegant Red and White Wedding Altar.png
rap-dam-cuoi/Elegant Red and White Wedding Entrance.png
rap-dam-cuoi/Elegant Red Floral Wedding Altar.png
rap-dam-cuoi/Lavish Red and Cream Wedding Stage.png
rap-dam-cuoi/Lavish Red and White Wedding Entrance.png
rap-dam-cuoi/Lush Red-and-White Wedding Backdrop.png
rap-dam-cuoi/Lều cưới đỏ trắng dưới trời xanh.png
rap-dam-cuoi/Vibrant Vietnamese Wedding Marquee Entrance.png
rap-dam-cuoi/Vietnamese Engagement Ceremony Celebration.png
`
  .trim()
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean);

/**
 * Chuyển đổi 1 đường dẫn file trong repo (VD: "rap-dam-cuoi/0053.jpg") thành đối tượng WeddingPhoto chuẩn
 */
export function buildPhotoFromRepoPath(repoPath: string, index: number): WeddingPhoto | null {
  const slashIdx = repoPath.indexOf('/');
  if (slashIdx === -1) return null;

  const folder = repoPath.slice(0, slashIdx) as keyof typeof GITHUB_PHOTO_REPO.folders;
  const folderMeta = GITHUB_PHOTO_REPO.folders[folder];
  if (!folderMeta) return null;

  const fileName = repoPath.slice(slashIdx + 1);
  if (!fileName || !IMAGE_EXT_REGEX.test(fileName)) return null;

  const id = fileName.replace(IMAGE_EXT_REGEX, '') || `photo-${index + 1}`;
  const encodedPath = repoPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const url = `${BASE_RAW_URL}/${encodedPath}`;
  const category: MarqueeCategory = folderMeta.category;
  const categoryName = folderMeta.categoryName;
  const name = `${categoryName} #${index + 1}`;

  return {
    id,
    name,
    title: name,
    category,
    categoryName,
    url,
    imageUrl: url,
    features: DEFAULT_FEATURES,
  };
}

function mapPathsToPhotos(paths: string[]): WeddingPhoto[] {
  return paths
    .map((path, idx) => buildPhotoFromRepoPath(path, idx))
    .filter((item): item is WeddingPhoto => item !== null);
}

function readCache(): { paths: string[]; timestamp: number } | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.paths) && parsed.paths.length > 0) {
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

function writeCache(paths: string[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ paths, timestamp: Date.now() })
    );
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Trả về ngay danh sách ảnh từ cache hoặc danh sách dự phòng (không cần JSON)
 */
export function getWeddingPhotos(): WeddingPhoto[] {
  const cached = readCache();
  if (cached) {
    return mapPathsToPhotos(cached.paths);
  }
  return mapPathsToPhotos(FALLBACK_PHOTO_PATHS);
}

/**
 * Tự động quét danh sách ảnh trực tiếp từ GitHub repository (không cần cập nhật file JSON)
 */
export async function fetchWeddingPhotos(): Promise<WeddingPhoto[]> {
  const cached = readCache();
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return mapPathsToPhotos(cached.paths);
  }

  try {
    const res = await fetch(GITHUB_TREE_API_URL, {
      headers: { Accept: 'application/vnd.github+json' },
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.tree)) {
        const folderPrefixes = Object.keys(GITHUB_PHOTO_REPO.folders).map((f) => `${f}/`);
        const livePaths: string[] = data.tree
          .filter(
            (entry: { type?: string; path?: string }) =>
              entry.type === 'blob' &&
              typeof entry.path === 'string' &&
              folderPrefixes.some((prefix) => entry.path!.startsWith(prefix)) &&
              IMAGE_EXT_REGEX.test(entry.path)
          )
          .map((entry: { path: string }) => entry.path)
          .sort((a: string, b: string) => a.localeCompare(b, undefined, { numeric: true }));

        if (livePaths.length > 0) {
          writeCache(livePaths);
          return mapPathsToPhotos(livePaths);
        }
      }
    }
  } catch (err) {
    console.warn('Không tải được danh sách ảnh từ GitHub API, dùng danh sách dự phòng:', err);
  }

  return getWeddingPhotos();
}
