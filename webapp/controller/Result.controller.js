sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend(
        "com.smod.ux.quizese.appui.controller.Result", {

        onInit: function () {
            this.getOwnerComponent()
                .getRouter()
                .getRoute("RouteResult")
                .attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function () {
            var oModel = this.getOwnerComponent().getModel("quiz");

            if (!oModel || !oModel.getProperty("/finished")) {
                this.getOwnerComponent()
                    .getRouter()
                    .navTo("RouteMain", {}, true);
                return;
            }

            var iScore = oModel.getProperty("/score");
            var iTotal = oModel.getProperty("/totalPoints");

            oModel.setProperty(
                "/resultPercent",
                iTotal ? Math.round((iScore / iTotal) * 100) : 0
            );

            if (!oModel.getProperty("/scoreSaved")) {
                this._saveScore();
            } else {
                this._loadScores();
            }
        },

        _saveScore: function () {
            var that = this;
            var oView = this.getView();
            var oQuizModel = this.getOwnerComponent().getModel("quiz");
            var oODataModel = this.getOwnerComponent().getModel();

            if (this._saving ||
                oQuizModel.getProperty("/scoreSaved")) {
                return;
            }

            this._saving = true;

            var oPayload = {
                Plynm: oQuizModel.getProperty("/player"),
                TtScr: String(oQuizModel.getProperty("/score"))
            };

            oQuizModel.setProperty("/saveFailed", false);
            oQuizModel.setProperty("/saveStatus", "Skor kaydediliyor...");
            oQuizModel.setProperty("/saveState", "Information");

            oView.setBusy(true);

            oODataModel.create("/ScoreSet", oPayload, {

                success: function () {
                    that._saving = false;
                    oView.setBusy(false);

                    oQuizModel.setProperty("/scoreSaved", true);
                    oQuizModel.setProperty("/saveStatus", "Skor başarıyla kaydedildi.");
                    oQuizModel.setProperty("/saveState", "Success");

                    MessageToast.show("Skorunuz kaydedildi.");

                    that._loadScores();
                },

                error: function (oError) {
                    that._saving = false;
                    oView.setBusy(false);

                    oQuizModel.setProperty("/saveFailed", true);
                    oQuizModel.setProperty("/saveStatus", "Skor kaydedilemedi.");
                    oQuizModel.setProperty("/saveState", "Error");

                    console.error("Score POST Error:", oError);

                    MessageBox.error(
                        "Skor SAP sistemine kaydedilemedi."
                    );

                    that._loadScores();
                }
            });
        },

        _loadScores: function () {
            var oView = this.getView();
            var oQuizModel = this.getOwnerComponent().getModel("quiz");
            var oODataModel = this.getOwnerComponent().getModel();

            oView.setBusy(true);

            oODataModel.read("/ScoreSet", {

                success: function (oData) {
                    var aScores = oData.results || [];

                    aScores.sort(function (a, b) {
                        return Number(b.TtScr || 0) -
                               Number(a.TtScr || 0);
                    });

                    aScores = aScores.map(function (oScore, iIndex) {
                        return Object.assign({}, oScore, {
                            rank: iIndex + 1
                        });
                    });

                    oQuizModel.setProperty("/leaderboard", aScores);

                    oView.setBusy(false);
                },

                error: function (oError) {
                    oView.setBusy(false);

                    console.error("Score GET Error:", oError);

                    MessageBox.error(
                        "Liderlik tablosu yüklenemedi."
                    );
                }
            });
        },

        onRefresh: function () {
            this._loadScores();
        },

        onRetrySave: function () {
            this._saveScore();
        },

        onRestart: function () {
            var oModel = this.getOwnerComponent().getModel("quiz");
            var sPlayer = oModel.getProperty("/player");

            oModel.setData({
                player: sPlayer,
                questions: [],
                currentIndex: 0,
                score: 0,
                totalPoints: 0,
                answers: [],
                leaderboard: [],
                finished: false,
                scoreSaved: false
            });

            this.getOwnerComponent()
                .getRouter()
                .navTo("RouteMain", {}, true);
        }
    });
});