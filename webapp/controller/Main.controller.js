sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, JSONModel, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend(
        "com.smod.ux.quizese.appui.controller.Main", {

        onInit: function () {
            var oQuizModel = new JSONModel({
                player: "",
                questions: [],
                currentIndex: 0,
                score: 0,
                totalPoints: 0,
                answers: [],
                leaderboard: []
            });

            this.getOwnerComponent().setModel(
                oQuizModel, "quiz"
            );
        },

        onStart: function () {
            var oView = this.getView();
            var oRouter = this.getOwnerComponent().getRouter();
            var oQuizModel = this.getOwnerComponent()
                .getModel("quiz");
            var oODataModel = this.getOwnerComponent()
                .getModel();

            var sPlayer = (
                oQuizModel.getProperty("/player") || ""
            ).trim();

            if (!sPlayer) {
                MessageToast.show("Lütfen adınızı giriniz.");
                oView.byId("playerInput").focus();
                return;
            }

            oView.setBusy(true);

            oODataModel.read("/QuestionSet", {
                success: function (oData) {
                    var aQuestions = oData.results || [];

                    oView.setBusy(false);

                    if (!aQuestions.length) {
                        MessageBox.warning(
                            "Soru havuzunda kayıt bulunamadı."
                        );
                        return;
                    }

                    var iTotalPoints = aQuestions.reduce(
                        function (iTotal, oQuestion) {
                            return iTotal +
                                Number(oQuestion.Poits || 0);
                        }, 0
                    );

                    oQuizModel.setData({
                        player: sPlayer,
                        questions: aQuestions,
                        currentIndex: 0,
                        score: 0,
                        totalPoints: iTotalPoints,
                        answers: [],
                        leaderboard: []
                    });

                    oRouter.navTo("RouteQuestion");
                },

                error: function (oError) {
                    oView.setBusy(false);

                    console.error("OData Error:", oError);

                    MessageBox.error(
                        "Sorular alınırken bir hata oluştu."
                    );
                }
            });
        }
    });
});