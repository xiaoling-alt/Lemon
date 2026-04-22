class AddressModel {
  AddressModel({
    required this.id,
    required this.receiver,
    required this.phone,
    required this.province,
    required this.city,
    required this.district,
    required this.detail,
    required this.isDefault,
  });

  final int id;
  final String receiver;
  final String phone;
  final String province;
  final String city;
  final String district;
  final String detail;
  final bool isDefault;

  String get fullAddress =>
      [province, city, district, detail].where((e) => e.trim().isNotEmpty).join(' ');

  factory AddressModel.fromJson(Map<String, dynamic> json) {
    int toInt(dynamic v, [int fallback = 0]) {
      if (v is num) return v.toInt();
      if (v is String) return int.tryParse(v) ?? fallback;
      return fallback;
    }

    bool toBool(dynamic v) {
      if (v is bool) return v;
      if (v is num) return v != 0;
      if (v is String) return v == 'true' || v == '1';
      return false;
    }

    return AddressModel(
      id: toInt(json['id']),
      receiver: json['receiver']?.toString() ?? '',
      phone: json['phone']?.toString() ?? '',
      province: json['province']?.toString() ?? '',
      city: json['city']?.toString() ?? '',
      district: json['district']?.toString() ?? '',
      detail: json['detail']?.toString() ?? '',
      isDefault: toBool(json['is_default']),
    );
  }

  Map<String, dynamic> toWriteJson({required bool isDefault}) {
    return {
      'receiver': receiver.trim(),
      'phone': phone.trim(),
      'province': province.trim(),
      'city': city.trim(),
      'district': district.trim(),
      'detail': detail.trim(),
      'is_default': isDefault,
    };
  }
}

