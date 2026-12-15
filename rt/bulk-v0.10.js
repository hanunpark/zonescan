/* 루티 상세보기 일괄 수정 v0.10 (2026-12-15) — 미리보기 후 확인하면 1건씩 저장 */
/*
 * 관리자 화면(admin.flowfix.co.kr) 탭 안에서 실행한다.
 * 시트(엑셀·구글시트)에서 복사한 '운송장번호 + 수정할 칸' 표를 붙여 넣으면
 * 건별로 현재 값 → 새 값과, 상세보기 '저장'이 보낼 내용을 똑같이 만들어 보여 준다.
 * 저장 내용 변환은 관리자 화면 코드(2026-12-14 배포본)의 adaptDetailResponseToForm →
 * 수정 화면 검증(zod, 모르는 키 제거) → adaptUpdateFormToRequest → 빈 문자열 null 처리를 옮긴 것.
 */
(function (root) {
  'use strict';
  var VER = 'v0.10 (2026-12-15)';
  var GAP = 500, MAX = 3000;   // 저장 간격(ms), 한 번에 처리할 최대 줄 수
  var API = 'https://api-prod.flowfix.co.kr/api/v1/';
  var ETC = '기타';

  /* ---------- 수정할 수 있는 칸 (시트 머리글 → 화면 폼 경로) ---------- */
  var FIELDS = {
    '비고1': ['remarkInfo', 'remark1'], '비고2': ['remarkInfo', 'remark2'],
    '비고3': ['remarkInfo', 'remark3'], '비고4': ['remarkInfo', 'remark4'],
    '비고5': ['remarkInfo', 'remark5'], '비고6': ['remarkInfo', 'remark6'],
    '비고7': ['remarkInfo', 'remark7'], '비고8': ['remarkInfo', 'remark8'],
    '고객요청사항': ['otherInfo', 'customerRequests'],
    '특이사항': ['otherInfo', 'specialRequirements'],
    // [폼 구역, 폼 칸, 저장 본문에서의 위치, 값 종류]
    '판매지점': ['basicOrderInfo', 'salesBranch', 'sales.salesBranch'],
    '주문번호(외부)': ['basicOrderInfo', 'externalOrderNumber', 'externalOrderNumber'],
    '누적주행거리': ['vehicleInfo', 'mileage', 'mileage', 'int'],
    // 지정일: 날짜만 바꾸면 시간은 그대로. 비우면 화면처럼 지정 시간도 함께 비운다.
    '지정일': ['scheduledInfo', 'requestedDate', 'scheduled.requestedDate', 'date']
  };
  var ALIAS = { '외부주문번호': '주문번호(외부)', '주행거리': '누적주행거리' };
  function reqPath(path) { return path[2] || (path[0] === 'remarkInfo' ? 'remarks.' + path[1] : path[1]); }
  function toFormValue(path, v) {
    if (path[3] === 'int') return v === '' || v == null ? null : Number(v);
    if (path[3] === 'date') return v === '' || v == null ? null : toDate(v);
    return v;
  }
  function formText(path, v) { return path[3] === 'date' ? (ymd(v) || '') : v == null ? '' : String(v); }
  // 이 칸을 바꿀 때 저장 본문에서 달라져도 되는 위치
  function allowedPaths(path, v) {
    var a = [reqPath(path)];
    if (path[1] === 'requestedDate' && v === '') a.push('scheduled.requestedTime');
    return a;
  }
  // 시트 날짜 → YYYY-MM-DD. 2026-12-20, 2026.12.20, 2026/12/20, 20261220, 2026-12-20(토) 허용
  function parseYmd(v) {
    var t = String(v).trim().replace(/\s*\([^)]*\)$/, '').replace(/\.$/, '');
    var m = /^(\d{4})[-./\s]+(\d{1,2})[-./\s]+(\d{1,2})$/.exec(t) || /^(\d{4})(\d{2})(\d{2})$/.exec(t);
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3], dt = new Date(y, mo - 1, d);
    if (y < 2000 || y > 2100 || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return ymd(dt);
  }
  var CLEAR = '(삭제)';
  /* 운송장 상태 코드 → 루티 화면 이름 (관리자 화면 코드 2026-12-11 추출, 인계문서 4장) */
  var STATUS = {PENDING_RECEIPT:'접수대기',RECEIPT_COMPLETED:'접수완료',RECEIPT_CONFIRMED:'접수확정',RECEPTION_HOLD:'접수보류',RECEPTION_CANCELLED:'접수취소',DIRECT_RECEIPT:'직송대기',RECEIPT_FINALIZED:'직송확정',PENDING_PURCHASE_ORDER:'발주대기',PURCHASE_ORDER_CONFIRMED:'발주확정',CANCELLATION_REQUESTED:'취소요청',CANCELLED:'취소완료',CANCELLED_AFTER_COMPLETION:'완료 후 취소',GATHERING_WAITING:'집하대기',GATHERING_COMPLETED:'집하완료',GATHERING_CONFIRMED:'집하확정',GATHERING_INBOUND_COMPLETED:'집하입고완료',PENDING_TRUNK_OUTBOUND:'간선출고대기',TRUNK_PICKING_IN_PROGRESS:'피킹중',TRUNK_PICKING_COMPLETED:'피킹완료',PACKING_COMPLETED:'패킹완료',CENTER_OUTBOUND_COMPLETED:'간선출고중',INBOUND_COMPLETED:'입고완료',UNASSIGNED:'미배정',DRIVER_ASSIGNED:'기사배정',UNCONFIRMED:'일정미확정',CONFIRMED:'일정확정',SCHEDULE_CONFIRMED:'일정확정',RESCHEDULED:'재약속',DRIVER_OUTBOUND_WAITING:'기사출고대기',DRIVER_OUTBOUND_COMPLETED:'기사출고',REDISPATCH_WAITING:'재출고대기',WORK_IN_PROGRESS:'작업중',WORK_COMPLETED:'작업완료',COMPLETED:'완료',DELIVERY_COMPLETED:'택배사완료',PICKUP_OUTBOUND_WAITING:'픽업대기',PICKUP_IN_PROGRESS:'픽업중',PICKUP_COMPLETED:'픽업완료',COLLECTING:'회수중',COLLECTION_COMPLETED:'회수완료',RETURNING:'반납중',RETURN_COMPLETED:'반납완료',VENDOR_RETURN_OUTBOUND:'반품출고',VENDOR_RETURN_COMPLETED:'반품완료'};
  function statusName(c) { return STATUS[c] || c || ''; }

  /* ---------- 날짜: dayjs(x).toDate() / format('YYYY-MM-DD') 와 같게 ---------- */
  function toDate(s) {
    if (s == null || s === '') return null;
    if (s instanceof Date) return s;
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(String(s));
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    return new Date(s);
  }
  function ymd(d) {
    d = toDate(d); if (!d) return null;
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function nn(v, d) { return v != null ? v : d; }
  function at(o, k) { return o == null ? undefined : o[k]; }   // 화면 코드의 null==o?void 0:o.k 와 같게

  /* ---------- 상세 응답 → 수정 폼 (adaptDetailResponseToForm) ---------- */
  function detailToForm(e) {
    var eG = e.scheduled || {}, eL = e.sales || {}, ep = e.orderer, eW = e.goodsInfo, eJ = e.recipient || {},
      eV = e.orderItems || [], ek = e.driverDetail, eZ = e.service || {}, sm = e.specificationMetadata,
      crc = e.collectionReturnCenter, pp = e.pickupPlace, gp = e.gatheringPlace, ac = e.additionalCosts, rm = e.remarks;
    var lv = function (v) { return { label: v, value: v }; };
    var di = eV.find(function (z) { return z.orderDetailItemId === e.orderDetailItemId; });
    return {
      basicOrderInfo: {
        orderDate: toDate(eG.orderDate), externalOrderNumber: nn(e.externalOrderNumber, ''), operator: eL.operator,
        supplierName: lv(eL.supplierName), salesBranch: nn(eL.branch, ''), salesChannel: lv(eL.channel), salesType: lv(eL.type),
        category: lv(eZ.category), method: lv(eZ.method),
        paymentMethod: e.paymentMethod ? { label: e.paymentMethod, value: e.paymentMethod } : null
      },
      recipientInfo: { name: eJ.name, phoneNumber1: eJ.phoneNumber1, phoneNumber2: nn(eJ.phoneNumber2, ''), zipcode: eJ.zipcode, address: eJ.address, detailAddress: nn(eJ.detailAddress, '') },
      ordererInfo: {
        name: nn(ep && ep.name, ''), phoneNumber1: nn(ep && ep.phoneNumber1, ''), phoneNumber2: nn(ep && ep.phoneNumber2, ''),
        zipcode: nn(ep && ep.zipcode, ''), address: nn(ep && ep.address, ''), detailAddress: nn(ep && ep.detailAddress, '')
      },
      goodsItemsInfo: eV,
      goodsInfo: {
        goodsId: nn(eW && eW.goodsId, null), goodsCode: nn(eW && eW.goodsCode, '상품 정보 검색'), externalGoodsCode: nn(eW && eW.externalGoodsCode, ''),
        name: nn(nn(eW && eW.goodsName, e.orderDisplayName), ''),
        quantity: nn(eW && eW.productCount != null ? String(eW.productCount) : null, '1'),
        specificationTypeCount: nn(e.specificationTypeCount != null ? String(e.specificationTypeCount) : null, '0'),
        totalComponentQuantity: nn(eW && eW.totalComponentQuantity != null ? String(eW.totalComponentQuantity) : null, String(eV.length)),
        orderTitle: e.orderDisplayName || '-',
        supplyPrice: nn(eW && eW.supplyPrice != null ? String(eW.supplyPrice) : null, null),
        deliveryPrice: nn(eW && eW.deliveryPrice != null ? String(eW.deliveryPrice) : null, null)
      },
      scheduledInfo: {
        receiptDate: eG.receiptDate ? toDate(eG.receiptDate) : null, requestedDate: eG.requestedDate ? toDate(eG.requestedDate) : null,
        requestedTime: nn(eG.requestedTime, null), appointedDate: eG.appointedDate ? toDate(eG.appointedDate) : null,
        appointedTime: nn(eG.appointedTime, null), dueDate: eG.dueDate ? toDate(eG.dueDate) : null,
        assignmentDate: eG.assignmentDate ? toDate(eG.assignmentDate) : null,
        driverOutboundCompletedDate: eG.driverOutboundCompletedDate ? toDate(eG.driverOutboundCompletedDate) : null,
        workStartedDate: nn(eG.workStartedDate, null), workCompletedDate: eG.workCompletedDate ? toDate(eG.workCompletedDate) : null,
        workCompletedTime: nn(eG.workCompletedTime, null)
      },
      deliveryInfo: {
        deliveryCompany: di && di.deliveryCompany ? lv(di.deliveryCompany) : null,
        deliveryCompanyEtc: nn(di && di.deliveryCompanyEtc, ''), courierTrackingNumber: nn(di && di.deliveryWaybillNumber, null)
      },
      vehicleInfo: {
        vehicleNumber: at(sm, 'vehicleNumber'), vehicleModel: at(sm, 'vehicleModel'), vehicleOption: at(sm, 'vehicleOption'),
        vehicleYear: at(sm, 'vehicleYear'), vinNumber: at(sm, 'vinNumber'),
        notes: nn(e.collectedItems && e.collectedItems[0] && e.collectedItems[0].notes, ''), mileage: nn(ek && ek.mileage, null)
      },
      otherInfo: { customerRequests: e.customerRequests, specialRequirements: e.specialRequirements, promotionId: e.promotionId, customerInfoUrls: nn(e.customerInfoUrls, []) },
      additionalCostsInfo: {
        exchangeCost1: nn(ac && ac.exchangeCost1, null), exchangeCost2: nn(ac && ac.exchangeCost2, null),
        resonanceWheelCost: nn(ac && ac.resonanceWheelCost, null), rotationCost: nn(ac && ac.rotationCost, null), etcCost: nn(ac && ac.etcCost, null)
      },
      remarkInfo: (function () { var o = {}; for (var k = 1; k <= 8; k++) o['remark' + k] = nn(rm && rm['remark' + k], ''); return o; })(),
      driverInfo: {
        id: at(ek, 'id'), name: nn(ek && ek.name, ''), grade: nn(ek && ek.grade, ''), phoneNumber: nn(ek && ek.phoneNumber, ''),
        notes: nn(ek && ek.notes, []), completedNote: nn(ek && ek.completedNote, null), customerDeliveryMemo: nn(ek && ek.customerDeliveryMemo, null),
        subDrivers: nn(ek && ek.subDrivers && ek.subDrivers.map(function (s) { return { label: s.name, value: String(s.id) }; }), [])
      },
      centerInfo: { id: e.centerId, name: e.centerId && e.centerName ? lv(e.centerName) : null },
      pickupInfo: {
        courier: pp && pp.courierId != null && pp.courierName != null ? { label: pp.courierName, value: String(pp.courierId) } : null,
        pickupPlace: pp && pp.id != null && pp.name != null ? { label: pp.name, value: String(pp.id) } : null
      },
      gatheringInfo: { gatheringPlace: gp && gp.id != null && gp.name != null ? { label: gp.name, value: String(gp.id) } : null },
      collectionReturnInfo: {
        centerType: crc && crc.type ? crc.type : null,
        center: crc && crc.id != null && crc.name != null ? { label: crc.name, value: String(crc.id) } : null
      },
      supplierInfo: {
        purchaseSupplier: e.purchaseSupplierId != null && e.purchaseSupplierName != null ? { label: e.purchaseSupplierName, value: String(e.purchaseSupplierId) } : null,
        desiredInboundDate: e.desiredInboundDate ? toDate(e.desiredInboundDate) : null
      }
    };
  }

  /* ---------- 수정 화면 검증 스키마의 키 목록 (zod object 는 모르는 키를 버림) ---------- */
  var SCHEMA = {
    basicOrderInfo: ['externalOrderNumber', 'operator', 'supplierName', 'salesChannel', 'salesType', 'salesBranch', 'category', 'method', 'paymentMethod', 'orderDate'],
    recipientInfo: ['name', 'phoneNumber1', 'phoneNumber2', 'zipcode', 'address', 'detailAddress'],
    ordererInfo: ['name', 'phoneNumber1', 'phoneNumber2', 'zipcode', 'address', 'detailAddress'],
    goodsInfo: ['goodsId', 'goodsCode', 'externalGoodsCode', 'name', 'quantity', 'totalComponentQuantity', 'specificationTypeCount', 'orderTitle', 'supplyPrice', 'deliveryPrice'],
    goodsItemsInfo: ['productId', 'waybillNumber', 'externalWaybillNumber', 'waybillAttribute', 'sku', 'externalSku', 'productCategory', 'productName', 'largeCategoryCode', 'mediumCategoryCode', 'smallCategoryCode', 'modelName', 'standardSpec', 'kanCode', 'barcode1', 'barcode2', 'widthMm', 'heightMm', 'depthMm', 'capacity', 'weight', 'note1', 'note2', 'note3', 'supplyPrice', 'deliveryPrice', 'productSupplyPrice', 'productSellingPrice', 'orderDetailItemId'],
    scheduledInfo: ['receiptDate', 'requestedDate', 'requestedTime', 'appointedDate', 'appointedTime', 'dueDate', 'assignmentDate', 'driverOutboundCompletedDate', 'workStartedDate', 'workCompletedDate', 'workCompletedTime'],
    deliveryInfo: ['deliveryCompany', 'deliveryCompanyEtc', 'courierTrackingNumber'],
    vehicleInfo: ['vehicleNumber', 'vehicleModel', 'vehicleOption', 'vehicleYear', 'vinNumber', 'notes', 'mileage'],
    otherInfo: ['customerRequests', 'specialRequirements', 'promotionId', 'customerInfoUrls'],
    additionalCostsInfo: ['exchangeCost1', 'exchangeCost2', 'resonanceWheelCost', 'rotationCost', 'etcCost'],
    centerInfo: ['id', 'name'],
    pickupInfo: ['courier', 'pickupPlace'],
    supplierInfo: ['purchaseSupplier', 'desiredInboundDate'],
    gatheringInfo: ['gatheringPlace'],
    collectionReturnInfo: ['centerType', 'center'],
    remarkInfo: ['remark1', 'remark2', 'remark3', 'remark4', 'remark5', 'remark6', 'remark7', 'remark8'],
    driverInfo: ['id', 'name', 'grade', 'phoneNumber', 'notes', 'completedNote', 'customerDeliveryMemo', 'subDrivers']
  };
  function pick(o, keys) {
    if (o == null) return o; var r = {};
    keys.forEach(function (k) { if (o[k] !== undefined) r[k] = o[k]; });
    return r;
  }
  function stripForm(f) {
    var r = {};
    Object.keys(SCHEMA).forEach(function (sec) {
      if (f[sec] === undefined) return;
      r[sec] = sec === 'goodsItemsInfo' ? (f[sec] || []).map(function (it) { return pick(it, SCHEMA[sec]); }) : pick(f[sec], SCHEMA[sec]);
    });
    return r;
  }

  /* 화면 검증에서 막히는 경우(이때는 화면에서도 저장이 안 됨) */
  var PHONE = /^0\d{1,3}-?\d{3,4}-?\d{4}$/;
  function validate(f) {
    var err = [], b = f.basicOrderInfo, r = f.recipientInfo, o = f.ordererInfo, g = f.goodsInfo;
    if (!b.operator) err.push('운영사');
    ['supplierName', 'salesChannel', 'salesType', 'category', 'method', 'paymentMethod'].forEach(function (k) { if (!(b[k] && b[k].value)) err.push('기본정보 ' + k); });
    if (!b.orderDate) err.push('주문일');
    if (!r.name) err.push('수취인 이름'); if (!r.zipcode) err.push('수취인 우편번호'); if (!r.address) err.push('수취인 주소');
    if (!PHONE.test(r.phoneNumber1 || '')) err.push('수취인 전화1 형식');
    if (r.phoneNumber2 && !PHONE.test(r.phoneNumber2)) err.push('수취인 전화2 형식');
    if (o.phoneNumber1 && !PHONE.test(o.phoneNumber1)) err.push('주문자 전화1 형식');
    if (o.phoneNumber2 && !PHONE.test(o.phoneNumber2)) err.push('주문자 전화2 형식');
    var cr = f.collectionReturnInfo || {};
    if ((b.category && b.category.value === '회수' || cr.centerType) && !(cr.center && cr.center.value)) err.push('회수/반납 센터');
    if (!g.goodsCode) err.push('상품코드'); if (!g.name) err.push('상품명'); if (!g.orderTitle) err.push('주문명');
    return err;
  }

  /* ---------- 폼 → 저장 요청 (adaptRegistFormToRequest + adaptUpdateFormToRequest) ---------- */
  function dropPrices(it) { var r = {}; Object.keys(it).forEach(function (k) { if (k !== 'productSupplyPrice' && k !== 'productSellingPrice') r[k] = it[k]; }); return r; }
  function deliveryOf(V) {
    var n = V.deliveryCompany && V.deliveryCompany.value != null ? V.deliveryCompany.value : null;
    return { deliveryCompany: n, deliveryCompanyEtc: (n === ETC && V.deliveryCompanyEtc && V.deliveryCompanyEtc.trim()) || null };
  }
  function registToRequest(f) {
    var Z = f.basicOrderInfo, G = f.recipientInfo, L = f.ordererInfo, p = f.goodsInfo, J = f.scheduledInfo, V = f.deliveryInfo,
      k = f.vehicleInfo, g = f.otherInfo, R = f.additionalCostsInfo, q = f.centerInfo, B = f.pickupInfo, F = f.supplierInfo,
      E = f.gatheringInfo, I = f.collectionReturnInfo, U = f.remarkInfo;
    var val = function (o) { return o == null ? undefined : o.value; };
    return {
      externalOrderNumber: Z.externalOrderNumber || null,
      sales: { operator: Z.operator, supplierName: nn(val(Z.supplierName), ''), salesChannel: nn(val(Z.salesChannel), ''), salesType: nn(val(Z.salesType), ''), salesBranch: Z.salesBranch || null },
      paymentMethod: val(Z.paymentMethod),
      service: { deliveryCompany: nn(B && B.courier ? B.courier.label : undefined, ''), category: nn(val(Z.category), ''), method: nn(val(Z.method), '') },
      recipient: G, orderer: L,
      goods: p.goodsId != null && p.goodsId > 0 ? {
        goodsId: p.goodsId, quantity: 1, fulfillmentType: val(Z.category) === '회수' ? 'Pickup' : 'Delivery',
        supplyPrice: p.supplyPrice != null && p.supplyPrice !== '' ? Number(p.supplyPrice) : null,
        deliveryPrice: p.deliveryPrice != null && p.deliveryPrice !== '' ? Number(p.deliveryPrice) : null
      } : null,
      collectedItems: [{ specType: 'TIRE', fulfillmentType: 'Pickup', notes: k.notes }],
      scheduled: {
        orderDate: ymd(Z.orderDate), requestedDate: J.requestedDate ? ymd(J.requestedDate) : null, requestedTime: nn(J.requestedTime, null),
        appointedDate: J.appointedDate ? ymd(J.appointedDate) : null, appointedTime: nn(J.appointedTime, null),
        dueDate: J.dueDate ? ymd(J.dueDate) : null, assignmentDate: J.assignmentDate ? ymd(J.assignmentDate) : null
      },
      orderSpecificationMetadata: { vehicleModel: k.vehicleModel, vehicleNumber: k.vehicleNumber, vehicleOption: k.vehicleOption, vehicleYear: k.vehicleYear, vinNumber: k.vinNumber },
      orderTitle: p.orderTitle, customerRequests: g.customerRequests, specialRequirements: g.specialRequirements, promotionId: g.promotionId, customerInfoUrls: g.customerInfoUrls,
      additionalCosts: R ? { exchangeCost1: nn(R.exchangeCost1, null), exchangeCost2: nn(R.exchangeCost2, null), resonanceWheelCost: nn(R.resonanceWheelCost, null), rotationCost: nn(R.rotationCost, null), etcCost: nn(R.etcCost, null) } : null,
      centerId: nn(q && q.id, null),
      pickupPlaceId: B && B.pickupPlace && B.pickupPlace.value ? Number(B.pickupPlace.value) : null,
      gatheringPlaceId: E && E.gatheringPlace && E.gatheringPlace.value ? Number(E.gatheringPlace.value) : null,
      collectionReturnCenterId: I && I.center && I.center.value ? Number(I.center.value) : null,
      purchaseSupplierId: F && F.purchaseSupplier && F.purchaseSupplier.value ? Number(F.purchaseSupplier.value) : null,
      desiredInboundDate: F && F.desiredInboundDate ? ymd(F.desiredInboundDate) : null,
      remarks: U ? (function () { var o = {}; for (var i = 1; i <= 8; i++) o['remark' + i] = U['remark' + i] || null; return o; })() : null
    };
  }
  function updateToRequest(form, odi) {
    var x = {}; Object.keys(form).forEach(function (k) { if (k !== 'driverInfo' && k !== 'centerInfo') x[k] = form[k]; });
    var v = form.driverInfo, r = form.centerInfo;
    var base = registToRequest(Object.assign({}, x, { centerInfo: r }));
    var dlv = deliveryOf(x.deliveryInfo);
    return Object.assign(base, {
      orderDetailItemId: odi,
      orderItems: x.goodsItemsInfo.map(function (e) {
        var z = e.orderDetailItemId, n = {}; Object.keys(e).forEach(function (k) { if (k !== 'orderDetailItemId') n[k] = e[k]; });
        var f = dropPrices(n);
        return Object.assign({}, f, {
          externalWaybillNumber: f.externalWaybillNumber === '-' ? null : f.externalWaybillNumber,
          waybillAttribute: f.waybillAttribute === '-' ? null : f.waybillAttribute,
          orderDetailItemId: z
        }, dlv, { deliveryWaybillNumber: x.deliveryInfo.courierTrackingNumber, fulfillmentType: 'Delivery' });
      }),
      driverId: v.id, centerId: r.id, customerDeliveryMemo: nn(v.customerDeliveryMemo, null), mileage: nn(x.vehicleInfo.mileage, null)
    });
  }
  function emptyToNull(e) {
    if (e == null) return e; if (e === '') return null;
    if (Array.isArray(e)) return e.map(emptyToNull);
    if (typeof e === 'object') { var l = {}; for (var t in e) if (Object.prototype.hasOwnProperty.call(e, t)) l[t] = emptyToNull(e[t]); return l; }
    return e;
  }
  function keepWaybillAttr(cleaned, raw) {
    return Object.assign({}, cleaned, { orderItems: cleaned.orderItems.map(function (e, i) { return Object.assign({}, e, { waybillAttribute: raw.orderItems[i] ? raw.orderItems[i].waybillAttribute : undefined }); }) });
  }
  /* 상세 응답 + 바꿀 칸 → 저장 요청 본문 (화면과 같은 순서) */
  function buildRequest(detail, changes) {
    var form = detailToForm(detail);
    (changes || []).forEach(function (c) {
      form[c.path[0]][c.path[1]] = toFormValue(c.path, c.value);
      if (c.path[1] === 'requestedDate' && !form.scheduledInfo.requestedDate) form.scheduledInfo.requestedTime = '';   // 화면: 지정일이 비면 시간도 비움
    });
    var errs = validate(form);
    var parsed = stripForm(form);
    var n = updateToRequest(parsed, detail.orderDetailItemId);
    return { body: keepWaybillAttr(emptyToNull(n), n), form: form, errors: errs };
  }

  /* ---------- 시트 붙여넣기 해석 ---------- */
  function parseTable(text) {
    var rows = [], row = [], cell = '', q = false, i, ch;
    text = String(text || '').replace(/\r\n?/g, '\n');
    for (i = 0; i < text.length; i++) {
      ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"' && cell === '') q = true;
      else if (ch === '\t' || ch === ',' && text.indexOf('\t') < 0) { row.push(cell); cell = ''; }
      else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return c.trim() !== ''; }); });
  }
  function normHead(h) { h = String(h || '').replace(/\s+/g, ''); return ALIAS[h] || h; }
  function readSheet(text) {
    var t = parseTable(text), out = { rows: [], errors: [], cols: [] };
    if (!t.length) { out.errors.push('붙여 넣은 내용이 없습니다.'); return out; }
    var head = t[0].map(normHead), wi = head.findIndex(function (h) { return h === '운송장번호'; });
    if (wi < 0) { out.errors.push('첫 줄에 "운송장번호" 열이 없습니다.'); return out; }
    head.forEach(function (h, i) {
      if (i === wi || !h) return;
      if (FIELDS[h]) out.cols.push({ i: i, name: h, path: FIELDS[h] });
      else out.errors.push('모르는 열 "' + t[0][i] + '"은(는) 건너뜁니다. 쓸 수 있는 열: ' + Object.keys(FIELDS).join(', '));
    });
    var seen = {};
    t.slice(1).forEach(function (r, k) {
      var wb = (r[wi] || '').trim(); if (!wb) return;
      var ch = [], bad = [];
      out.cols.forEach(function (c) {
        var v = r[c.i] == null ? '' : String(r[c.i]);
        if (v.trim() === '') return;                      // 빈 칸 = 바꾸지 않음
        var val = v.trim() === CLEAR ? '' : v;
        if (c.path[3] === 'int' && val !== '') {
          val = val.replace(/[,\s]/g, '').replace(/km$/i, '');
          if (!/^\d+$/.test(val) || Number(val) > 999999) { bad.push(c.name + ' 값 "' + v + '"은(는) 0~999,999 정수가 아닙니다'); return; }
          val = String(Number(val));
        }
        if (c.path[3] === 'date' && val !== '') {
          var d = parseYmd(val);
          if (!d) { bad.push(c.name + ' 값 "' + v + '"은(는) 날짜(예: 2026-12-20)가 아닙니다'); return; }
          val = d;
        }
        ch.push({ name: c.name, path: c.path, value: val });
      });
      out.rows.push({ line: k + 2, waybill: wb, changes: ch, dup: !!seen[wb], bad: bad });
      seen[wb] = 1;
    });
    return out;
  }

  /* ---------- 루티 조회 (GET 만) ---------- */
  function token() {
    var m = document.cookie.split('; ').find(function (c) { return c.indexOf('flowfix-admin-access-token=') === 0; });
    return m ? m.split('=')[1] : null;
  }
  // 로그인 만료: 토큰이 없거나 서버가 401/403 을 주면 그 자리에서 멈춘다
  function isAuthErr(msg) { return !token() || /실패 40[13]/.test(String(msg || '')); }
  function tokenLeft() {   // 토큰 남은 시간(분). 읽을 수 없으면 null
    try { var t = decodeURIComponent(token() || '').split('.')[1]; if (!t) return null; t = t.replace(/-/g, '+').replace(/_/g, '/');
      var j = JSON.parse(decodeURIComponent(escape(atob(t)))); return j.exp ? Math.floor((j.exp * 1000 - Date.now()) / 60000) : null; } catch (e) { return null; }
  }
  function eta(t0, done, total) {   // 남은 예상 시간 글
    if (done < 3) return ''; var ms = (Date.now() - t0) / done * (total - done), m = Math.round(ms / 60000);
    return ' · 남은 시간 약 ' + (m < 1 ? '1분 미만' : m < 60 ? m + '분' : Math.floor(m / 60) + '시간 ' + (m % 60) + '분');
  }
  var AUTH_MSG = '루티 로그인이 풀려 멈췄습니다. 루티에 다시 로그인한 뒤 같은 시트(또는 「못 한 줄 CSV」)로 미리보기 → 저장하면 이미 바뀐 줄은 건너뛰고 남은 줄만 저장됩니다.';
  var TIMEOUT = 20000;   // 응답이 이 시간(ms) 안에 안 오면 실패로 본다
  function tfetch(url, opt) {
    var ac = typeof AbortController !== 'undefined' ? new AbortController() : null, t;
    if (ac) { opt.signal = ac.signal; t = setTimeout(function () { ac.abort(); }, TIMEOUT); }
    return fetch(url, opt).then(function (r) { clearTimeout(t); return r; }, function (e) {
      clearTimeout(t); throw new Error(e && e.name === 'AbortError' ? '응답 시간 초과(' + TIMEOUT / 1000 + '초)' : '통신 실패');
    });
  }
  function get(path) {
    return tfetch(API + path, { method: 'GET', headers: { Authorization: 'Bearer ' + token() }, credentials: 'include' })
      .then(function (r) { if (!r.ok) throw new Error('조회 실패 ' + r.status); return r.json(); })
      .then(function (j) { return j.data; });
  }
  function listRows(d) { return Array.isArray(d) ? d : (d && (d.content || d.items || d.list)) || []; }
  function findOrder(wb) {
    return get('admin/orders?waybillNumber=' + encodeURIComponent(wb) + '&page=1&size=20').then(function (d) {
      var rows = listRows(d).filter(function (r) { return r.waybillNumber === wb; });
      if (!rows.length) throw new Error('운송장번호를 찾지 못했습니다');
      if (rows.length > 1) throw new Error('같은 운송장번호가 ' + rows.length + '건 있습니다');
      return rows[0];
    });
  }
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------- 저장 (루티에 쓰는 유일한 곳) ---------- */
  function put(path, body) {
    return tfetch(API + path, {
      method: 'PUT', headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify(body)
    }).then(function (r) {
      if (r.ok) return true;
      return r.text().then(function (t) { var m = ''; try { m = JSON.parse(t).message || ''; } catch (e) { m = t.slice(0, 120); } throw new Error('저장 실패 ' + r.status + (m ? ' — ' + m : '')); });
    });
  }
  /* 한 건 저장: 다시 읽기 → 미리보기 뒤 바뀌었는지 확인 → 저장 → 다시 읽어 요청한 칸만 바뀌었는지 확인.
     결과 ok=true 면 성공, stop=true 면 이후 저장을 멈춰야 하는 이상. */
  function saveRow(pv) {
    var odi = pv.odi, changes = pv.items.filter(function (x) { return !x.same; }).map(function (x) { return { path: x.path, value: x.to }; });
    return get('admin/orders/' + odi).then(function (d0) {
      if (d0.orderId !== pv.orderId) return { ok: false, msg: '상세 조회 결과가 다른 주문입니다', stop: true };
      var f0 = detailToForm(d0);
      var moved = pv.items.filter(function (x) { return formText(x.path, f0[x.path[0]][x.path[1]]) !== x.from; });
      if (moved.length) return { ok: false, msg: '미리보기 뒤에 값이 바뀌어 건너뜀: ' + moved.map(function (x) { return x.name; }).join(', ') };
      var req = buildRequest(d0, changes);
      if (req.errors.length) return { ok: false, msg: '화면 검증 막힘: ' + req.errors.join(', ') };
      var expect = req.body;
      var check = function (note) {   // 다시 읽어 보낸 본문과 같은지
        return sleep(300).then(function () { return get('admin/orders/' + odi); }).then(function (d1) {
          var diff = diffPaths(expect, buildRequest(d1, []).body);
          if (!diff.length) return { ok: true, msg: '저장·확인 완료' + (note || '') };
          if (note && diffPaths(req0, buildRequest(d1, []).body).length === 0) return { ok: false, stop: true, msg: '저장 응답이 없었고 다시 읽어 보니 저장 안 됨' };
          return { ok: false, stop: true, msg: '저장 후 확인 불일치: ' + diff.join(', ') };
        }, function (e) { return { ok: false, stop: true, msg: '저장했지만 다시 읽지 못해 확인 못 함(' + e.message + '). 루티에서 확인해 주세요' }; });
      };
      var req0 = buildRequest(d0, []).body;
      return put('admin/orders/order-manage/edit/' + pv.orderId, expect).then(function () { return check(''); }, function (e) {
        if (/^저장 실패/.test(e.message)) return { ok: false, stop: /^저장 실패 5/.test(e.message) || isAuthErr(e.message), msg: e.message };
        return check(' (저장 응답 없음 → 다시 읽어 확인)');   // 시간 초과·통신 실패: 실제 저장 여부를 다시 읽어 판단
      });
    }).then(function (res) { if (!res.ok && isAuthErr(res.msg)) { res.stop = true; res.auth = true; } return res; },
      function (e) { return { ok: false, stop: /^저장 실패 5|Failed to fetch/.test(e.message) || isAuthErr(e.message), auth: isAuthErr(e.message), msg: e.message }; });
  }

  /* 한 줄 미리보기: 찾기 → 상세 → 현재값/새값 → 저장 본문(바꾸기 전·후 비교) */
  function previewRow(row) {
    return findOrder(row.waybill).then(function (lr) {
      return get('admin/orders/' + lr.orderDetailItemId).then(function (detail) {
        if (detail.orderDetailItemId !== lr.orderDetailItemId || detail.orderId !== lr.orderId) throw new Error('상세 조회 결과가 다른 주문입니다');
        var form0 = detailToForm(detail);
        var items = row.changes.map(function (c) {
          var cur = formText(c.path, form0[c.path[0]][c.path[1]]);
          return { name: c.name, path: c.path, from: cur, to: c.value, same: cur === c.value };
        });
        var todo = items.filter(function (x) { return !x.same; });
        var before = buildRequest(detail, []), after = buildRequest(detail, todo.map(function (x) { return { path: x.path, value: x.to }; }));
        var diff = diffPaths(before.body, after.body);
        var allowed = [].concat.apply([], todo.map(function (x) { return allowedPaths(x.path, x.to); }));
        var extra = diff.filter(function (p) { return allowed.indexOf(p) < 0; });
        return {
          row: row, orderId: lr.orderId, odi: lr.orderDetailItemId, status: lr.waybillStatus, items: items, todo: todo.length,
          body: after.body, errors: after.errors, extra: extra,
          url: 'admin/orders/order-manage/edit/' + lr.orderId
        };
      });
    });
  }
  /* 비고 등은 주문(orderId)에 하나뿐: 같은 주문의 다른 운송장 줄은 한 번만 저장한다.
     앞 줄과 바꿀 값이 같으면 merged(함께 반영), 다르면 conflict(둘 다 막음). */
  function sameOrder(prev, r) {
    var lead = prev.filter(function (p) { return !p.error && p.orderId === r.orderId; })[0];
    if (!lead) return null;
    var sig = function (x) { return x.row.changes.map(function (c) { return c.name + '=' + c.value; }).sort().join('\n'); };
    return sig(lead) === sig(r) ? { merged: lead } : { conflict: lead };
  }
  function diffPaths(a, b, pre, out) {
    out = out || []; pre = pre || '';
    var ka = a && typeof a === 'object' ? Object.keys(a) : [], kb = b && typeof b === 'object' ? Object.keys(b) : [];
    if (!ka.length && !kb.length) { if (JSON.stringify(a) !== JSON.stringify(b)) out.push(pre); return out; }
    ka.concat(kb).filter(function (k, i, s) { return s.indexOf(k) === i; }).forEach(function (k) { diffPaths(a ? a[k] : undefined, b ? b[k] : undefined, pre ? pre + '.' + k : k, out); });
    return out;
  }

  /* 저장되지 않은(또는 문제로 막힌) 줄: 조회 실패, 검증 막힘, 저장 실패, (저장을 시작했다면) 멈춰서 못 한 줄.
     바뀌는 값 없음·저장 성공·묶여 저장된 줄은 제외 */
  function failedRows(results, saveStarted) {
    return results.filter(function (r) {
      if (r.error) return true;
      if (r.saved) return !r.saved.ok;
      if (!r.todo) return false;
      if (r.ready) return !!saveStarted;
      return !r.mergedInto;
    }).map(function (r) { return r.row; }).filter(function (row) { return row && row.waybill; });
  }

  /* ---------- 화면 ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function csv(rows) { return '﻿' + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n'); }
  function download(name, text) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; a.click(); }

  function open() {
    var old = document.getElementById('rt-bulk'); if (old) old.remove();
    var box = document.createElement('div'); box.id = 'rt-bulk';
    box.innerHTML = '<style>#rt-bulk{position:fixed;inset:24px;z-index:99999;background:#fff;border:1px solid #888;border-radius:10px;box-shadow:0 8px 40px rgba(0,0,0,.3);display:flex;flex-direction:column;font:13px/1.5 sans-serif;color:#222}#rt-bulk header{padding:10px 14px;border-bottom:1px solid #ddd;display:flex;gap:10px;align-items:center}#rt-bulk header b{font-size:15px}#rt-bulk .tag{background:#fde68a;border-radius:4px;padding:1px 6px}#rt-bulk main{flex:1;overflow:auto;padding:12px 14px}#rt-bulk textarea{width:100%;height:120px;font:12px monospace}#rt-bulk table{border-collapse:collapse;width:100%;margin-top:8px}#rt-bulk td,#rt-bulk th{border:1px solid #ddd;padding:4px 6px;vertical-align:top;text-align:left}#rt-bulk th{background:#f5f5f5}#rt-bulk .ok{color:#15803d}#rt-bulk .bad{color:#b91c1c}#rt-bulk .dim{color:#888}#rt-bulk button{padding:5px 12px;border:1px solid #777;border-radius:6px;background:#fff;cursor:pointer}#rt-bulk button.p{background:#6d5dfc;color:#fff;border-color:#6d5dfc}#rt-bulk button:disabled{background:#e5e5e5!important;color:#999!important;border-color:#ccc!important;cursor:not-allowed}#rt-bulk .st{font-weight:700;color:#6d5dfc}#rt-bulk pre{max-height:240px;overflow:auto;background:#f8f8f8;padding:6px;font-size:11px}#rt-bulk table.only-bad tr.r-ok{display:none}#rt-bulk label{user-select:none}</style>' +
      '<header><b>상세보기 일괄 수정</b><span class="tag">미리보기 → 확인 후 저장</span><span class="dim">' + VER + '</span><span style="flex:1"></span><button data-a="x">닫기</button></header>' +
      '<main><div>엑셀·구글시트에서 <b>머리글 줄까지</b> 복사해 붙여 넣으세요. 열: <b>운송장번호</b> + ' + Object.keys(FIELDS).join(', ') + '. 빈 칸은 바꾸지 않고, 값을 지우려면 <b>' + CLEAR + '</b>라고 적습니다.</div>' +
      '<textarea placeholder="운송장번호\t비고8&#10;2007-0005-0555\t입력테스트2"></textarea>' +
      '<div style="margin-top:6px;display:flex;gap:8px"><button class="p" data-a="go">미리보기</button><button data-a="bk" disabled>현재 값 백업 CSV</button><button data-a="rs" disabled>결과 CSV</button><button class="p" data-a="sv" disabled>저장하기</button><button class="p" data-a="sv2" style="display:none;background:#b91c1c;border-color:#b91c1c">정말 저장</button><button data-a="fl" disabled>못 한 줄 CSV</button><label><input type="checkbox" data-a="ob"> 실패·문제만 보기</label><span class="st dim"></span></div><div class="out"></div></main>';
    document.body.appendChild(box);
    var $ = function (s) { return box.querySelector(s); }, results = [];
    var busy = false, guard = function (e) { if (busy) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', guard);   // 처리 중에 탭을 닫거나 새로고침하면 경고
    var setBusy = function (b) { busy = b; };
    var mark = function (tr, ok) { tr.className = ok ? 'r-ok' : 'r-bad'; };
    $('[data-a=x]').onclick = function () { if (busy && !confirm('처리 중입니다. 닫으면 남은 줄은 처리되지 않습니다. 닫을까요?')) return; busy = false; window.removeEventListener('beforeunload', guard); box.remove(); };
    $('[data-a=ob]').onchange = function () { var t = $('table'); if (t) t.classList.toggle('only-bad', this.checked); };
    var cols = [];   // 못 한 줄 CSV 에 쓸 칸 이름(붙여 넣은 순서)
    $('[data-a=go]').onclick = function () {
      var sh = readSheet($('textarea').value), st = $('.st'), out = $('.out');
      results = []; $('[data-a=bk]').disabled = $('[data-a=rs]').disabled = $('[data-a=sv]').disabled = $('[data-a=fl]').disabled = true; $('[data-a=sv2]').style.display = 'none';
      cols = sh.cols ? sh.cols.map(function (c) { return c.name; }) : [];
      if (sh.rows.length > MAX) { out.innerHTML = '<div class="bad">한 번에 ' + MAX + '줄까지만 처리합니다. 나눠서 붙여 넣어 주세요.</div>'; return; }
      out.innerHTML = sh.errors.map(function (e) { return '<div class="bad">' + esc(e) + '</div>'; }).join('');
      if (!sh.rows.length) return;
      if (!token()) { out.innerHTML += '<div class="bad">루티 로그인이 필요합니다.</div>'; return; }
      var tb = document.createElement('table');
      tb.innerHTML = '<tr><th>줄</th><th>운송장번호</th><th>상태</th><th>바뀌는 칸 (현재 → 새 값)</th><th>판정</th><th>보낼 내용</th></tr>';
      out.appendChild(tb); if ($('[data-a=ob]').checked) tb.classList.add('only-bad');
      var i = 0, t0 = Date.now(), left = tokenLeft(); setBusy(true); $('[data-a=go]').disabled = true;
      var finish = function () { setBusy(false); $('[data-a=go]').disabled = false; $('[data-a=bk]').disabled = $('[data-a=rs]').disabled = $('[data-a=fl]').disabled = false; };
      (function next() {
        if (i < sh.rows.length && !token()) { finish(); $('[data-a=sv]').disabled = true; st.textContent = '루티 로그인이 풀려 미리보기를 멈췄습니다(' + i + ' / ' + sh.rows.length + '). 다시 로그인한 뒤 미리보기를 다시 눌러 주세요.'; return; }
        if (i >= sh.rows.length) {
          finish();
          var nr = results.filter(function (r) { return r.ready; }).length;
          st.textContent = '미리보기 완료: ' + nr + '건 저장 가능 / 전체 ' + results.length + '건';
          $('[data-a=sv]').disabled = !nr; $('[data-a=sv]').textContent = '저장하기 (' + nr + '건)';
          var need = Math.ceil(nr * 2.2 / 60), tl = tokenLeft();
          if (nr > 50) st.textContent += ' · 저장 예상 약 ' + need + '분';
          if (tl != null && tl < need + 5) st.textContent += ' · 루티 로그인 남은 시간이 약 ' + tl + '분이라 저장 중 풀릴 수 있습니다. 다시 로그인하고 미리보기를 한 번 더 하거나, 시트를 나눠 주세요';
          return;
        }
        var row = sh.rows[i++]; st.textContent = '조회 중 ' + i + ' / ' + sh.rows.length + eta(t0, i - 1, sh.rows.length);
        var tr = tb.insertRow(); tr.innerHTML = '<td>' + row.line + '</td><td>' + esc(row.waybill) + '</td><td colspan=4 class="dim">조회 중…</td>';
        var p = row.bad && row.bad.length ? Promise.reject(new Error(row.bad.join(' / '))) : row.dup ? Promise.reject(new Error('위쪽 줄과 운송장번호가 겹칩니다')) : !row.changes.length ? Promise.reject(new Error('바꿀 값이 없습니다')) : previewRow(row);
        p.then(function (r) {
          r.tr = tr;
          var problems = r.errors.map(function (e) { return '화면 검증 막힘: ' + e; }).concat(r.extra.length ? ['요청한 칸 말고도 바뀌는 곳: ' + r.extra.join(', ')] : []);
          var so = sameOrder(results, r);
          if (so && so.conflict) {
            problems.push('같은 주문인 ' + so.conflict.row.line + '번째 줄과 바꿀 값이 다릅니다(비고는 주문에 하나뿐). 한 줄로 맞춰 주세요');
            if (so.conflict.ready) { so.conflict.ready = false; so.conflict.tr.cells[4].innerHTML = '<span class="bad">같은 주문인 ' + row.line + '번째 줄과 바꿀 값이 다릅니다</span>'; }
          }
          r.ready = r.todo > 0 && !problems.length && !(so && so.merged); results.push(r);
          if (so && so.merged && r.todo) r.mergedInto = so.merged.row.line;
          tr.innerHTML = '<td>' + row.line + '</td><td>' + esc(row.waybill) + '</td><td>' + esc(statusName(r.status)) + '</td><td>' +
            r.items.map(function (x) { return '<div><b>' + esc(x.name) + '</b>: <span class="dim">' + (esc(x.from) || '(빈 값)') + '</span> → ' + (esc(x.to) || '(빈 값)') + (x.same ? ' <span class="dim">(같음)</span>' : '') + '</div>'; }).join('') + '</td><td>' +
            (problems.length ? '<span class="bad">' + problems.map(esc).join('<br>') + '</span>' : !r.todo ? '<span class="dim">바뀌는 값 없음</span>' : r.mergedInto ? '<span class="ok">같은 주문 — ' + r.mergedInto + '번째 줄 저장 때 함께 반영</span>' : '<span class="ok">저장 가능</span>') + '</td><td><details><summary>PUT ' + esc(r.url) + '</summary><pre></pre></details></td>';
          var dt = tr.querySelector('details'); dt.ontoggle = function () { var pr = dt.querySelector('pre'); if (dt.open && !pr.textContent) pr.textContent = JSON.stringify(r.body, null, 1); };   // 3,000줄에서도 가볍게: 펼칠 때만 그림
          mark(tr, !problems.length);
        }, function (e) {
          if (isAuthErr(e.message)) { i = sh.rows.length + 1; }   // 로그인 만료: 아래에서 멈춤
          results.push({ row: row, error: e.message, tr: tr });
          tr.innerHTML = '<td>' + row.line + '</td><td>' + esc(row.waybill) + '</td><td></td><td></td><td class="bad">' + esc(e.message) + '</td><td></td>'; mark(tr, false);
        }).then(function () {
          if (i > sh.rows.length) { finish(); $('[data-a=sv]').disabled = true; st.textContent = '루티 로그인이 풀려 미리보기를 멈췄습니다. 다시 로그인한 뒤 미리보기를 다시 눌러 주세요.'; return; }
          return sleep(300).then(next);
        });
      })();
    };
    $('[data-a=sv]').onclick = function () {
      $('[data-a=sv]').disabled = true; var b2 = $('[data-a=sv2]'); b2.style.display = '';
      b2.textContent = '정말 저장 (' + results.filter(function (r) { return r.ready; }).length + '건) — 먼저 백업 CSV를 받아 두세요';
    };
    $('[data-a=sv2]').onclick = function () {
      var b2 = $('[data-a=sv2]'), st = $('.st'); b2.style.display = 'none'; $('[data-a=go]').disabled = true;
      results.saveStarted = true;
      var todo = results.filter(function (r) { return r.ready; }), k = 0, okN = 0, failN = 0, t0 = Date.now(); setBusy(true);
      var end = function (msg) { st.textContent = msg; setBusy(false); $('[data-a=go]').disabled = false; };
      (function next() {
        if (k >= todo.length) return end('저장 끝: 성공 ' + okN + '건, 실패·건너뜀 ' + failN + '건' + (failN ? ' — 「실패·문제만 보기」나 「못 한 줄 CSV」로 확인하세요' : ''));
        if (!token()) return end(AUTH_MSG + ' (성공 ' + okN + '건, 남은 ' + (todo.length - k) + '건)');
        var r = todo[k++]; st.textContent = '저장 중 ' + k + ' / ' + todo.length + ' (성공 ' + okN + ', 실패 ' + failN + ')' + eta(t0, k - 1, todo.length);
        var cell = r.tr.cells[4]; cell.innerHTML = '<span class="dim">저장 중…</span>';
        saveRow(r).then(function (res) {
          r.saved = res; if (res.ok) okN++; else failN++;
          cell.innerHTML = res.ok ? '<span class="ok">' + esc(res.msg) + '</span>' : '<span class="bad">' + esc(res.msg) + '</span>'; mark(r.tr, res.ok);
          results.forEach(function (m) {   // 같은 주문으로 묶인 줄에도 결과 표시
            if (m.mergedInto !== r.row.line) return;
            m.saved = { ok: res.ok, msg: r.row.line + '번째 줄과 함께 ' + (res.ok ? '저장됨' : '실패: ' + res.msg) };
            m.tr.cells[4].innerHTML = '<span class="' + (res.ok ? 'ok' : 'bad') + '">' + esc(m.saved.msg) + '</span>'; mark(m.tr, res.ok);
          });
          if (res.stop) return end((res.auth || isAuthErr(res.msg) ? AUTH_MSG + ' ' : '이상이 있어 멈췄습니다: ') + '성공 ' + okN + '건, 남은 ' + (todo.length - k) + '건은 저장하지 않음');
          sleep(GAP).then(next);
        }).catch(function (e) { cell.innerHTML = '<span class="bad">' + esc(e.message) + '</span>'; mark(r.tr, false); end('오류로 멈췄습니다: ' + e.message); });
      })();
    };
    $('[data-a=fl]').onclick = function () {   // 저장 안 된 줄을 붙여 넣던 모양(운송장번호 + 칸)으로 — 고쳐서 다시 붙여 넣기용
      var rows = [['운송장번호'].concat(cols)];
      failedRows(results, results.saveStarted).forEach(function (row) {
        var v = {}; row.changes.forEach(function (c) { v[c.name] = c.value === '' ? CLEAR : c.value; });
        rows.push([row.waybill].concat(cols.map(function (c) { return v[c] == null ? '' : v[c]; })));
      });
      download('루티_일괄수정_실패줄_' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.csv', csv(rows));
    };
    $('[data-a=bk]').onclick = function () {
      var rows = [['운송장번호', '칸', '현재 값']];
      results.forEach(function (r) { (r.items || []).forEach(function (x) { rows.push([r.row.waybill, x.name, x.from]); }); });
      download('루티_일괄수정_백업_' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.csv', csv(rows));
    };
    $('[data-a=rs]').onclick = function () {
      var rows = [['줄', '운송장번호', '상태', '칸', '현재 값', '새 값', '판정']];
      results.forEach(function (r) {
        if (r.error) rows.push([r.row.line, r.row.waybill, '', '', '', '', r.error]);
        else r.items.forEach(function (x) { rows.push([r.row.line, r.row.waybill, statusName(r.status), x.name, x.from, x.to, x.same ? '같음' : r.saved ? r.saved.msg : r.mergedInto ? r.mergedInto + '번째 줄과 같은 주문(그 줄 저장 때 함께 반영)' : r.ready ? '저장 가능(저장 안 함)' : (r.errors.concat(r.extra)).join(' / ')]); });
      });
      download('루티_일괄수정_결과_' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.csv', csv(rows));
    };
  }

  var api = { VER: VER, FIELDS: FIELDS, detailToForm: detailToForm, stripForm: stripForm, validate: validate, updateToRequest: updateToRequest, emptyToNull: emptyToNull, buildRequest: buildRequest, readSheet: readSheet, parseTable: parseTable, diffPaths: diffPaths, previewRow: previewRow, saveRow: saveRow, sameOrder: sameOrder, statusName: statusName, parseYmd: parseYmd, failedRows: failedRows, isAuthErr: isAuthErr, open: open };
  root.rtBulkEdit = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else if (typeof document !== 'undefined' && /flowfix\.co\.kr$/.test(location.hostname)) open();
})(typeof window !== 'undefined' ? window : globalThis);
