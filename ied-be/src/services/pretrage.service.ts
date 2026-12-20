import type { ParametriPretrage } from "ied-shared";
import { Types } from "mongoose";
import { Pretrage, type PretrageType } from "../models/pretrage.model";

export const getAllPretrage = async () => {
  try {
    const result = await Pretrage.find({}).exec();
    return result.map((item) => item);
  } catch (error) {
    console.error("Error finding pretrage", error);
    throw error;
  }
};

export const savePretraga = async (
  queryParameters: ParametriPretrage,
  pretraga: { id?: string; naziv: string },
) => {
  try {
    const pretragaData: Partial<PretrageType> = {};
    pretragaData.nazivPretrage = pretraga.naziv || "pretraga bez imena";

    pretragaData.mesta =
      queryParameters.mesta?.map((mesto) => new Types.ObjectId(mesto)) ?? [];
    pretragaData.delatnosti =
      queryParameters.delatnosti?.map((id) => new Types.ObjectId(id)) ?? [];
    pretragaData.velicineFirme = queryParameters.velicineFirme;
    pretragaData.radnaMesta =
      queryParameters.radnaMesta?.map((id) => new Types.ObjectId(id)) ?? [];
    pretragaData.tipoviFirme =
      queryParameters.tipoviFirme?.map((id) => new Types.ObjectId(id)) ?? [];

    pretragaData.imeFirme = queryParameters.imeFirme;
    pretragaData.email = queryParameters.email;
    pretragaData.pib = queryParameters.pib;

    pretragaData.negacije = queryParameters.negacije;
    pretragaData.stanjaFirme = queryParameters.stanjaFirme;
    pretragaData.jbkjs = queryParameters.jbkjs;
    pretragaData.maticniBroj = queryParameters.maticniBroj;
    pretragaData.komentar = queryParameters.komentar;
    pretragaData.imePrezime = queryParameters.imePrezime;
    pretragaData.emailZaposlenog = queryParameters.emailZaposlenog;
    pretragaData.firmaMailingStatus = queryParameters.firmaMailingStatus;
    pretragaData.zaposleniMailingStatus =
      queryParameters.zaposleniMailingStatus;
    pretragaData.tipoviSeminara =
      queryParameters.tipoviSeminara?.map(
        (tipSeminara) => new Types.ObjectId(tipSeminara),
      ) ?? [];
    pretragaData.seminari = queryParameters.seminari;

    const p = await Pretrage.findOneAndUpdate(
      { _id: pretraga.id },
      { $set: pretragaData },
      { returnDocument: "after", runValidators: true },
    );

    if (!p) {
      await Pretrage.create(pretragaData);
    }
  } catch (error) {
    console.error("Error saving pretraga", error);
    throw error;
  }
};

export const deletePretraga = async (id: string) => {
  try {
    await Pretrage.findByIdAndDelete(id);
  } catch (error) {
    console.error("Error deleting pretraga", error);
    throw error;
  }
};
