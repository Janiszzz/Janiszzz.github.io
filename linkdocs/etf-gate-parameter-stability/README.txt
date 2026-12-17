# ETF门控阈值稳定性研究

数据截止：2026-12-07。方案、实现与分析日期：2026-12-15。
离线复算使用 Betalens 本地行情快照，交易成本和现金利息均为零。

## 阅读顺序
1. article.md：完整报告。网页引用的图位于figures/，PDF图集可直接阅读。
2. protocol.json：阈值网格、初筛、稳定性及滚动验证约束。
3. ETF门控参数稳定性.xlsx：中文工作簿。walk_results.csv保留全部693条账户。
4. scan_full/及scan_train/：收录进入细扫的规则、各档绩效及稳定邻域。
5. folds/与walk_folds.csv：前三完整自然年选参、下一年执行。候选集为空时执行原策略。
6. rolling/：逐个可交易日起点，20/60/120/252/504交易日收盘退出。相邻窗口共享交易日。

7. reader_*.csv：十条规则通过率、逐年回退原因、门控与原策略扣费后年化收益、生物医药方向拆分。reader_checks.py 读取冻结结果，reader_figure.py 重绘方向对照，article.py 从原实验和补充统计生成文章。

## 路径及复算
压缩包保留工作区相对结构：runtime/batches/etf_gate_stability_20261215为新研究，
runtime/batches/etf_gates_20261215为原实验的必要输入快照，betalens-factor/仅含导入所需模块。
原始文件SHA256见MANIFEST.json。压缩包CRC也已检查。

在解压根目录创建Python环境，按requirements-reproduction.txt安装依赖，再运行：
    export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
    python runtime/batches/etf_gate_stability_20261215/reproduce.py --combine-only
上式在副本中重建汇总表。完整重跑改为 --force --workers 5，会覆盖副本中的计算输出。
原始行情和已有文章保持原样。作者本机可运行以下命令，核对旧文哈希及各项统计。
    python runtime/batches/etf_gate_stability_20261215/verify.py
原始verify.py的旧文校验路径指向作者本地。在别处请用reproduce.py --verify，它会只跳过此项本机路径校验。
    python runtime/batches/etf_gate_stability_20261215/reproduce.py --verify
    python runtime/batches/etf_gate_stability_20261215/summarize.py
绘图需要matplotlib、scipy、中文字体。figures.py可重建PNG及PDF。交互图另附离线包，解压打开index.html。

## 结果边界
按快照中的中文名及比较基准去重，511 只 ETF 具备足够的历史数据。
243.5 万个账户按参数与评价区间计数，相邻参数共享交易日。
16 组通过绩效和持有体验门槛，全部滚动账户经 BH 校正后满足 q < 0.05 的正增量账户数为 0。
本次滚动验证沿用此前研究的历史行情。
