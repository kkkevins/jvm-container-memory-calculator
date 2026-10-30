function ohjvmCalc(i) {
  var limit = i.limitMiB;
  var heap = i.heapMode === 'pct' ? limit * i.heapPct / 100 : i.xmxMiB;
  var directUnset = i.directCapMiB === null;
  var direct = directUnset ? i.directUseMiB : i.directCapMiB;
  var stacks = i.threads * i.xssKiB / 1024;
  var gc = heap * i.gcPct / 100;
  var parts = [
    { key: 'heap', label: 'Heap (max)', mib: heap },
    { key: 'gc', label: 'GC & JVM internals', mib: gc },
    { key: 'meta', label: 'Metaspace', mib: i.metaspaceMiB },
    { key: 'code', label: 'Code cache', mib: i.codeCacheMiB },
    { key: 'stack', label: 'Thread stacks', mib: stacks },
    { key: 'direct', label: 'Direct buffers', mib: direct },
    { key: 'other', label: 'Other native', mib: i.otherMiB }
  ];
  var total = 0;
  parts.forEach(function (p) { total += p.mib; });
  var headroom = limit - total;
  var headroomPct = headroom / limit * 100;

  // Without -XX:MaxDirectMemorySize the cap defaults to roughly the max heap size.
  var worstTotal = directUnset ? total - direct + heap : total;

  var status = total > limit ? 'over' : (headroomPct < i.marginPct ? 'tight' : 'ok');

  var nonHeap = i.metaspaceMiB + i.codeCacheMiB + stacks + direct + i.otherMiB;
  var heapBudget = limit * (1 - i.marginPct / 100) - nonHeap;
  var recHeap = Math.floor(heapBudget / (1 + i.gcPct / 100));
  var recPct = Math.floor(recHeap / limit * 100);
  var recDirect = Math.max(32, Math.ceil(direct / 32) * 32);

  return {
    heap: heap,
    parts: parts,
    total: total,
    headroom: headroom,
    headroomPct: headroomPct,
    directUnset: directUnset,
    worstTotal: worstTotal,
    status: status,
    recHeap: recHeap,
    recPct: recPct,
    recDirect: recDirect,
    tooSmall: recHeap < 128
  };
}
