import '../../core/network/api_client.dart';
import 'address_model.dart';

class AddressesRepository {
  AddressesRepository({ApiClient? client}) : _client = client ?? ApiClient();

  final ApiClient _client;

  Future<List<AddressModel>> fetchAddresses() async {
    final payload = await _client.getList('/addresses');
    return payload
        .whereType<Map<String, dynamic>>()
        .map(AddressModel.fromJson)
        .toList();
  }

  Future<AddressModel> createAddress({
    required AddressModel input,
    required bool isDefault,
  }) async {
    final payload = await _client.postJson(
      '/addresses',
      body: input.toWriteJson(isDefault: isDefault),
    );
    return AddressModel.fromJson(payload);
  }

  Future<AddressModel> updateAddress({
    required int id,
    required AddressModel input,
    required bool isDefault,
  }) async {
    final payload = await _client.patchJson(
      '/addresses/$id',
      body: input.toWriteJson(isDefault: isDefault),
    );
    return AddressModel.fromJson(payload);
  }

  Future<void> deleteAddress(int id) async {
    await _client.delete('/addresses/$id');
  }

  Future<AddressModel> setDefault(int id) async {
    final payload = await _client.patchJson(
      '/addresses/$id',
      body: {'is_default': true},
    );
    return AddressModel.fromJson(payload);
  }
}

