ETF门控参数稳定性研究：放开行情缺失资格筛查后的重跑
数据截至2026-12-07，研究与文章修订日期2026-12-15。
511只ETF计算，750个滚动账户、3198次年度选择；缺失行情与旧quality_ok字段仅记录。
旧实验相同2853次年度选择中，采用规则1931次、沿用原策略922次。
股票ETF有47组通过绩效门槛，货币ETF另有4组。FDR q<0.05的显著正改善账户数为0。
正文主表为103只股票、债券、黄金ETF，至少三个测试年份及504个测试日。

阅读：article.md是修订正文，figures是全部图片，viewer/index.html是离线交互图。
每组ZIP按DOWNLOAD-ALL-PARTS.txt所列全部下载，逐个解压到同一目录并合并文件夹。
研究包保留工作区相对路径，根目录requirements-reproduction.txt给出依赖版本。
在解压根目录创建Python环境后运行：
  python runtime/batches/etf_gate_stability_relaxed_20261215/reproduce.py --combine-only
完整计算：
  python runtime/batches/etf_gate_stability_relaxed_20261215/reproduce.py --force --workers 5
汇总与验证：
  python runtime/batches/etf_gate_stability_relaxed_20261215/summarize.py
  python runtime/batches/etf_gate_stability_relaxed_20261215/reproduce.py --verify
正文补充统计与图：blog_enrich.py、blog_figures.py，输出位于blog_revision。
原始价格快照位于runtime/batches/etf_gates_20261215，旧实验对照表位于etf_gate_stability_20261215。
绘图使用Matplotlib和中文字体，路径按本机字体位置调整。
