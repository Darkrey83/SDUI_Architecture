//
//  File.swift
//  MyLOFT
//
//  Created by Mrugrajsinh Vansadia on 23/12/18.
//  Copyright © 2018 Facebook. All rights reserved.

//   let mVProxyConfigModel = try MVProxyConfigModel(json)

import Foundation

class MVProxyConfigModel: Codable {
  let instituteID: String
  let proxyHost: String
  let proxyPort: Int
  let proxyPass: String
  let proxyUser: String
  let isOnCampus: Bool
  var whiteListDomains: [String]
  
  enum CodingKeys: String, CodingKey {
    case instituteID = "instituteId"
    case proxyHost = "proxyHost"
    case proxyPort = "proxyPort"
    case proxyPass = "proxyPass"
    case proxyUser = "proxyUser"
    case isOnCampus = "isOnCampus"
    case whiteListDomains = "whiteListDomains"
  }
  
  init(instituteID: String, proxyHost: String, proxyPort: Int, proxyPass: String, proxyUser: String, whiteListDomains: [String], isOnCampus: Bool) {
    self.instituteID = instituteID
    self.proxyHost = proxyHost
    self.proxyPort = proxyPort
    self.proxyPass = proxyPass
    self.proxyUser = proxyUser
    self.whiteListDomains = whiteListDomains
    self.isOnCampus = isOnCampus
  }
}

// MARK: Convenience initializers and mutators

extension MVProxyConfigModel {
  convenience init(data: Data) throws {
    let me = try newJSONDecoder().decode(MVProxyConfigModel.self, from: data)
    self.init(instituteID: me.instituteID, proxyHost: me.proxyHost, proxyPort: me.proxyPort, proxyPass: me.proxyPass, proxyUser: me.proxyUser, whiteListDomains: me.whiteListDomains,isOnCampus: me.isOnCampus)
  }
  
  convenience init(_ json: String, using encoding: String.Encoding = .utf8) throws {
    guard let data = json.data(using: encoding) else {
      throw NSError(domain: "JSONDecoding", code: 0, userInfo: nil)
    }
    try self.init(data: data)
  }
  
  convenience init(fromURL url: URL) throws {
    try self.init(data: try Data(contentsOf: url))
  }
  
  func with(
    instituteID: String? = nil,
    proxyHost: String? = nil,
    proxyPort: Int? = nil,
    proxyPass: String? = nil,
    proxyUser: String? = nil,
    whiteListDomains: [String]? = nil,
    isOnCampus: Bool? = false
    ) -> MVProxyConfigModel {
    return MVProxyConfigModel(
      instituteID: instituteID ?? self.instituteID,
      proxyHost: proxyHost ?? self.proxyHost,
      proxyPort: proxyPort ?? self.proxyPort,
      proxyPass: proxyPass ?? self.proxyPass,
      proxyUser: proxyUser ?? self.proxyUser,
      whiteListDomains: whiteListDomains ?? self.whiteListDomains,
      isOnCampus : isOnCampus ?? self.isOnCampus
    )
  }
  
  func jsonData() throws -> Data {
    return try newJSONEncoder().encode(self)
  }
  
  func jsonString(encoding: String.Encoding = .utf8) throws -> String? {
    return String(data: try self.jsonData(), encoding: encoding)
  }
}

func newJSONDecoder() -> JSONDecoder {
  let decoder = JSONDecoder()
  if #available(iOS 10.0, OSX 10.12, tvOS 10.0, watchOS 3.0, *) {
    decoder.dateDecodingStrategy = .iso8601
  }
  return decoder
}

func newJSONEncoder() -> JSONEncoder {
  let encoder = JSONEncoder()
  if #available(iOS 10.0, OSX 10.12, tvOS 10.0, watchOS 3.0, *) {
    encoder.dateEncodingStrategy = .iso8601
  }
  return encoder
}
