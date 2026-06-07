import type {
  FileEntry,
  Measurement,
  MetricDef,
  MetricKey,
  Stage,
  StageKey,
} from "@/types"

let counter = 0
export function uid(prefix = "id"): string {
  counter += 1
  return `${prefix}_${Date.now().toString(36)}_${counter.toString(36)}`
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function round(n: number, decimals = 1): number {
  const f = 10 ** decimals
  return Math.round(n * f) / f
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/** Magnetic-head SEM measurement parameters (values in nanometres). */
export const METRICS: MetricDef[] = [
  { key: "throatHeight", label: "Throat Height", short: "TH", unit: "nm", min: 90, max: 150 },
  { key: "poleWidth", label: "Pole / Track Width", short: "PW", unit: "nm", min: 60, max: 110 },
  { key: "stripeHeight", label: "Stripe Height", short: "SH", unit: "nm", min: 40, max: 90 },
  { key: "readerWidth", label: "Reader Width", short: "RW", unit: "nm", min: 30, max: 70 },
  { key: "writeGap", label: "Write Gap", short: "WG", unit: "nm", min: 20, max: 55 },
]

export const METRIC_MAP: Record<MetricKey, MetricDef> = METRICS.reduce(
  (acc, m) => {
    acc[m.key] = m
    return acc
  },
  {} as Record<MetricKey, MetricDef>,
)

const WAFER_LOTS = ["W12A", "W12B", "W14C", "X09", "X11", "M22", "M23"]
const IRRELEVANT = [
  { name: "thumbs.db", note: "系统缩略图缓存，非测量数据" },
  { name: ".DS_Store", note: "macOS 目录索引文件" },
  { name: "readme.txt", note: "纯文本说明，无法解析为测量数据" },
  { name: "calibration.log", note: "设备日志文件，已忽略" },
  { name: "preview_screenshot.bmp", note: "非 SEM 原图格式（BMP），跳过" },
]

/** Generate a mock task name from a virtual lot id. */
export function mockTaskName(): string {
  const lot = pick(WAFER_LOTS)
  const slot = String(Math.floor(rand(1, 25))).padStart(2, "0")
  return `磁头批次 ${lot}-${slot}`
}

/**
 * Simulate scanning a folder / file selection. Produces a realistic mix of
 * SEM images, an Excel data file, and some irrelevant files.
 */
export function generateScannedFiles(source: "folder" | "files"): FileEntry[] {
  const imageCount = Math.floor(rand(6, 13))
  const lot = pick(WAFER_LOTS)
  const files: FileEntry[] = []

  for (let i = 0; i < imageCount; i++) {
    const id = String(i + 1).padStart(3, "0")
    const corrupt = Math.random() < 0.12
    files.push({
      id: uid("file"),
      name: `SEM_${lot}_${id}.tif`,
      kind: "image",
      sizeKb: Math.round(rand(820, 4200)),
      status: corrupt ? "warning" : "valid",
      message: corrupt ? "图像对比度偏低，建议复核" : undefined,
    })
  }

  // One (sometimes two) Excel data files.
  files.push({
    id: uid("file"),
    name: `measure_table_${lot}.xlsx`,
    kind: "data",
    sizeKb: Math.round(rand(40, 180)),
    status: "valid",
  })
  if (Math.random() < 0.4) {
    files.push({
      id: uid("file"),
      name: `metadata_${lot}.csv`,
      kind: "data",
      sizeKb: Math.round(rand(8, 40)),
      status: "warning",
      message: "缺少部分列（die_x, die_y），可继续上传",
    })
  }

  // Irrelevant / invalid files (only when scanning a folder).
  if (source === "folder") {
    const noise = Math.floor(rand(1, 4))
    for (let i = 0; i < noise; i++) {
      const item = IRRELEVANT[i % IRRELEVANT.length]
      files.push({
        id: uid("file"),
        name: item.name,
        kind: "unknown",
        sizeKb: Math.round(rand(1, 60)),
        status: "invalid",
        message: item.note,
      })
    }
  }

  return files
}

export const STAGE_TEMPLATE: Array<Pick<Stage, "key" | "label" | "description">> = [
  { key: "uploadServer", label: "上传至服务器", description: "将文件传输到处理节点" },
  { key: "validate", label: "验证文件", description: "校验图片格式与数据完整性" },
  { key: "uploadCloud", label: "上传至云端", description: "归档原始文件到对象存储" },
  { key: "processing", label: "处理 / 入库", description: "保存图片、转化并写入数据库" },
  { key: "measuring", label: "深度学习测量", description: "运行测量模型并保存测量数据" },
]

export function createInitialStages(): Stage[] {
  return STAGE_TEMPLATE.map((s, idx) => ({
    ...s,
    status: idx === 0 ? "running" : "pending",
    progress: 0,
    startedAt: idx === 0 ? Date.now() : undefined,
  }))
}

const STAGE_DETAIL: Record<StageKey, () => string> = {
  uploadServer: () => `已接收 ${Math.floor(rand(8, 14))} 个文件`,
  validate: () => "格式与校验通过",
  uploadCloud: () => "已归档至 oss://metrohead/raw",
  processing: () => `写入 ${Math.floor(rand(200, 900))} 条记录`,
  measuring: () => "测量模型 v2.3 完成推理",
}

export function stageDetail(key: StageKey): string {
  return STAGE_DETAIL[key]()
}

/** Generate AI measurement rows, one per accepted SEM image. */
export function generateMeasurements(files: FileEntry[]): Measurement[] {
  return files
    .filter((f) => f.kind === "image" && f.status !== "invalid")
    .map((f) => {
      const values = {} as Record<MetricKey, number>
      const aiValues = {} as Record<MetricKey, number>
      for (const m of METRICS) {
        // Occasionally push a value slightly out of spec to exercise the UI.
        const span = m.max - m.min
        const v = round(rand(m.min - span * 0.08, m.max + span * 0.08))
        values[m.key] = v
        aiValues[m.key] = v
      }
      const confidence = round(rand(0.62, 0.99), 2)
      return {
        id: uid("m"),
        imageName: f.name,
        values,
        aiValues,
        confidence,
        flagged: confidence < 0.8,
        reviewed: false,
      }
    })
}

/** Simulate re-uploading a single file: returns a clean, valid version. */
export function reuploadFile(file: FileEntry): FileEntry {
  return {
    ...file,
    id: uid("file"),
    status: "valid",
    message: undefined,
    sizeKb:
      file.kind === "image"
        ? Math.round(rand(820, 4200))
        : Math.round(rand(40, 180)),
  }
}

export function isWithinSpec(key: MetricKey, value: number): boolean {
  const def = METRIC_MAP[key]
  return value >= def.min && value <= def.max
}
